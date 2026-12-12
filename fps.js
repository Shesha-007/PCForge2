(() => {
  "use strict";

  // FPSHQ's current public API. The older /api/v1/games catalogue route is no longer used here.
  const API_BASE = "https://fpshq.com/api/v1";
  const GAME_LIMIT = 24;
  const POPULAR_GAMES = [
    "Cyberpunk 2077",
    "Counter-Strike 2",
    "Fortnite",
    "Grand Theft Auto V",
    "Red Dead Redemption 2",
    "Elden Ring",
    "Valorant",
    "Apex Legends",
    "PUBG: Battlegrounds",
    "Minecraft",
    "Forza Horizon 5",
    "Hogwarts Legacy",
    "The Witcher 3: Wild Hunt",
    "Baldur's Gate 3",
    "Starfield",
    "Call of Duty: Warzone",
    "Marvel Rivals",
    "Overwatch 2",
    "Tom Clancy's Rainbow Six Siege",
    "Dota 2",
    "League of Legends",
    "Rust",
    "Escape from Tarkov",
    "The Last of Us Part I",
    "God of War",
    "Marvel's Spider-Man Remastered",
    "Resident Evil 4",
    "Black Myth: Wukong",
    "HELLDIVERS 2",
    "Palworld",
    "ARK: Survival Ascended",
    "Microsoft Flight Simulator 2024",
    "F1 24",
    "Genshin Impact",
    "Satisfactory",
    "Monster Hunter Wilds",
    "Battlefield 6",
    "Assassin's Creed Shadows",
    "Ghost of Tsushima Director's Cut",
    "THE FINALS",
    "DOOM Eternal",
    "Sekiro: Shadows Die Twice",
    "Silent Hill 2",
    "The Elder Scrolls V: Skyrim Special Edition",
    "Horizon Forbidden West Complete Edition",
    "Forza Motorsport",
    "Hades II",
    "Team Fortress 2"
  ];

  const $ = id => document.getElementById(id);
  let games = [];
  let visibleGames = [];
  let selectedGames = new Map();
  let isRunning = false;
  let remoteSearchToken = 0;
  let searchDebounce = null;
  let gpuLookupLabel = "";
  let cpuLookupLabel = "";

  function setStatus(message, isError = false) {
    const node = $("fps-status");
    if (!node) return;
    node.textContent = message;
    node.classList.toggle("is-error", isError);
  }

  function setResultStatus(message, isError = false) {
    const node = $("fps-result-status");
    if (!node) return;
    node.textContent = message;
    node.classList.toggle("is-error", isError);
  }

  function getSelectedOption(id) {
    const select = $(id);
    if (!select || !select.options.length || !select.value) return null;
    const option = select.options[select.selectedIndex];
    return { id: select.value, name: option ? option.textContent.trim() : select.value };
  }

  function updateBuildSummary() {
    const cpu = getSelectedOption("cpu");
    const gpu = getSelectedOption("gpu");
    $("fps-cpu-label").textContent = cpu ? cpu.name : "Choose a CPU in PC Builder";
    $("fps-gpu-label").textContent = gpu ? gpu.name : "Choose a GPU in PC Builder";
  }

  function observeBuildSelectors() {
    ["cpu", "gpu"].forEach(id => {
      const select = $(id);
      if (!select) return;
      select.addEventListener("change", updateBuildSummary);
      const observer = new MutationObserver(updateBuildSummary);
      observer.observe(select, { childList: true });
    });
    updateBuildSummary();
  }

  async function apiGet(path) {
    let response;
    try {
      response = await fetch(API_BASE + path, {
        method: "GET",
        headers: { "Accept": "application/json" },
        cache: "default"
      });
    } catch (error) {
      if (error && (error.name === "TypeError" || error.name === "NetworkError")) {
        throw new Error("Pixetronics could not connect to FPSHQ. Check your internet connection or browser content blocker, then try again.");
      }
      throw error;
    }

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const message = payload && (payload.message || payload.error);
      if (response.status === 429) {
        throw new Error("FPSHQ rate limit reached. Wait about a minute before trying again.");
      }
      if (response.status === 404) {
        throw new Error("FPSHQ did not find a matching game or hardware entry for this request.");
      }
      throw new Error(message || "FPSHQ returned HTTP " + response.status + ".");
    }
    if (!payload || payload.ok === false) {
      throw new Error(payload && (payload.message || payload.error) || "FPSHQ returned an invalid response.");
    }
    return payload;
  }

  function slugify(value) {
    return String(value || "").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function normalizeName(value) {
    return String(value || "").toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/\b(nvidia|amd|intel|geforce|radeon|graphics card|graphics|processor|desktop|gpu|cpu)\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim().replace(/\s+/g, " ");
  }

  // Handles different envelopes (root array, data array, nested games/results/items).
  function extractEntities(payload) {
    const found = [];
    const seenObjects = new WeakSet();
    const seenSlugs = new Set();

    function visit(node, depth) {
      if (!node || depth > 7 || typeof node !== "object") return;
      if (seenObjects.has(node)) return;
      seenObjects.add(node);

      if (Array.isArray(node)) {
        node.forEach(item => visit(item, depth + 1));
        return;
      }

      const slug = node.slug || node.game_slug || node.gpu_slug || node.cpu_slug;
      const name = node.name || node.title || node.model || node.game_name || node.gpu_name;
      if (slug && name) {
        const key = String(slug);
        if (!seenSlugs.has(key)) {
          seenSlugs.add(key);
          found.push({ ...node, slug: key, name: String(name) });
        }
      }
      Object.keys(node).forEach(key => {
        const value = node[key];
        if (value && typeof value === "object") visit(value, depth + 1);
      });
    }

    visit(payload, 0);
    return found;
  }

  function findBestMatch(rows, requestedName) {
    if (!rows.length) return null;
    const wanted = normalizeName(requestedName);
    const exact = rows.find(row => normalizeName(row.name) === wanted);
    if (exact) return exact;

    const candidates = rows
      .map(row => {
        const actual = normalizeName(row.name);
        let score = 0;
        if (actual === wanted) score = 100;
        else if (actual.startsWith(wanted) || wanted.startsWith(actual)) score = 75;
        else if (actual.includes(wanted) || wanted.includes(actual)) score = 55;
        else {
          const words = wanted.split(" ").filter(Boolean);
          const matched = words.filter(word => actual.includes(word)).length;
          score = words.length ? Math.round((matched / words.length) * 45) : 0;
        }
        return { row, score };
      })
      .sort((a, b) => b.score - a.score);
    return candidates[0] && candidates[0].score >= 38 ? candidates[0].row : null;
  }

  function makeLocalGame(name) {
    const key = "popular:" + slugify(name);
    return { key, name, slug: null, origin: "popular" };
  }

  function makeRemoteGame(item) {
    return {
      key: "fpshq:" + item.slug,
      name: item.name,
      slug: item.slug,
      origin: "FPSHQ",
      year: item.year || item.release_year || ""
    };
  }

  function updateSelectionCount() {
    $("fps-selection-count").textContent =
      games.length + "+ games · " + selectedGames.size + " / " + GAME_LIMIT + " selected";
    $("fps-run").disabled = selectedGames.size === 0 || isRunning;
  }

  function renderGameList() {
    const container = $("fps-game-list");
    const nodes = visibleGames.map(game => {
      const label = document.createElement("label");
      label.className = "fps-game-choice";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = game.key;
      checkbox.checked = selectedGames.has(game.key);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          if (selectedGames.size >= GAME_LIMIT) {
            checkbox.checked = false;
            setStatus("You can estimate up to " + GAME_LIMIT + " games in one run. The full game list contains more titles.", true);
            return;
          }
          selectedGames.set(game.key, game);
        } else {
          selectedGames.delete(game.key);
        }
        updateSelectionCount();
      });
      const copy = document.createElement("span");
      copy.className = "fps-game-choice-copy";
      const title = document.createElement("strong");
      title.textContent = game.name;
      const meta = document.createElement("small");
      meta.textContent = game.origin === "FPSHQ" ? "FPSHQ CATALOGUE" : "POPULAR GAME";
      copy.append(title, meta);
      label.append(checkbox, copy);
      return label;
    });

    if (!nodes.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No matches in the popular list. Searching the full FPSHQ game catalogue…";
      nodes.push(empty);
    }
    container.replaceChildren(...nodes);
    updateSelectionCount();
  }

  function renderInitialResults() {
    const empty = document.createElement("div");
    empty.className = "empty-state fps-results-empty";
    empty.textContent = "Choose games on the left and estimate FPS for your current PC Builder configuration.";
    $("fps-results").replaceChildren(empty);
  }

  function loadPopularGames() {
    const unique = new Map();
    POPULAR_GAMES.forEach(name => {
      const game = makeLocalGame(name);
      unique.set(game.key, game);
    });
    games = Array.from(unique.values());
    visibleGames = games.slice();
    selectedGames = new Map(games.slice(0, 5).map(game => [game.key, game]));
    renderGameList();
    renderInitialResults();
    setStatus(games.length + " popular games ready. Search FPSHQ's full catalogue for more titles.");
    setResultStatus("READY");
  }

  async function searchRemoteGames(query) {
    const requestToken = ++remoteSearchToken;
    const normalizedQuery = query.trim();
    if (normalizedQuery.length < 2) return;

    setStatus("Searching FPSHQ for “" + normalizedQuery + "”…");
    try {
      const payload = await apiGet("/search?q=" + encodeURIComponent(normalizedQuery) + "&type=game&limit=10");
      if (requestToken !== remoteSearchToken) return;
      const rows = extractEntities(payload);
      const remote = rows.map(makeRemoteGame);
      const merged = new Map();
      const localMatches = games.filter(game => game.name.toLowerCase().includes(normalizedQuery.toLowerCase()));
      localMatches.forEach(game => merged.set(normalizeName(game.name), game));
      remote.forEach(game => {
        const key = normalizeName(game.name);
        const localMatch = merged.get(key);
        if (localMatch) {
          const upgraded = { ...localMatch, slug: game.slug, origin: "FPSHQ" };
          merged.set(key, upgraded);
          if (selectedGames.has(localMatch.key)) selectedGames.set(localMatch.key, upgraded);
        } else {
          merged.set(key, game);
        }
      });
      visibleGames = Array.from(merged.values()).slice(0, 60);
      renderGameList();
      setStatus(remote.length
        ? remote.length + " FPSHQ catalogue matches found. Select games to estimate."
        : localMatches.length + " popular-list matches. No additional FPSHQ matches for this search.");
    } catch (error) {
      if (requestToken !== remoteSearchToken) return;
      visibleGames = games.filter(game => game.name.toLowerCase().includes(normalizedQuery.toLowerCase()));
      renderGameList();
      setStatus("FPSHQ search is unavailable: " + error.message + " The 40+ popular titles are still selectable.", true);
    }
  }

  function handleGameSearch() {
    const query = $("fps-game-search").value.trim();
    window.clearTimeout(searchDebounce);
    remoteSearchToken++;
    if (!query) {
      visibleGames = games.slice();
      renderGameList();
      setStatus(games.length + " popular games ready. Search the full FPSHQ catalogue any time.");
      return;
    }
    visibleGames = games.filter(game => game.name.toLowerCase().includes(query.toLowerCase()));
    renderGameList();
    if (query.length >= 2) {
      searchDebounce = window.setTimeout(() => searchRemoteGames(query), 320);
    } else {
      setStatus("Type at least 2 characters to search the FPSHQ catalogue.");
    }
  }

  async function searchHardware(type, name) {
    const payload = await apiGet(
      "/search?q=" + encodeURIComponent(name) +
      "&type=" + encodeURIComponent(type) + "&limit=10"
    );
    return findBestMatch(extractEntities(payload), name);
  }

  async function resolveGpuSlug(gpu) {
    const matched = await searchHardware("gpu", gpu.name);
    if (!matched || !matched.slug) {
      throw new Error("FPSHQ could not match “" + gpu.name + "”. Try another GPU in PC Builder.");
    }
    gpuLookupLabel = matched.name;
    return matched.slug;
  }

  async function resolveCpuSlug(cpu) {
    if (!cpu) return null;
    try {
      const matched = await searchHardware("cpu", cpu.name);
      if (matched && matched.slug) {
        cpuLookupLabel = matched.name;
        return matched.slug;
      }
    } catch (error) {
      // CPU is optional in the public FPS endpoint; continue with a GPU-focused result.
    }
    return null;
  }

  async function resolveGameSlug(game) {
    if (game.slug) return game.slug;
    const payload = await apiGet("/search?q=" + encodeURIComponent(game.name) + "&type=game&limit=10");
    const matched = findBestMatch(extractEntities(payload), game.name);
    if (!matched || !matched.slug) {
      throw new Error("FPSHQ has no matching catalogue entry for “" + game.name + "”.");
    }
    return matched.slug;
  }

  function getResultObject(payload) {
    if (payload && payload.data && typeof payload.data === "object" && payload.data.fps !== undefined) return payload.data;
    return payload;
  }

  function sourceLabel(result) {
    const source = String(result.source || "").toLowerCase();
    const basis = String(result.basis || "").toLowerCase();
    if (source === "benchmark" || basis === "measured") return "Measured benchmark";
    if (source === "prediction" || basis === "model") return "FPSHQ estimate";
    return "FPSHQ result";
  }

  function safeRange(value) {
    if (Array.isArray(value) && value.length >= 2) {
      const min = Number(value[0]), max = Number(value[1]);
      if (Number.isFinite(min) && Number.isFinite(max) && min !== max) return [Math.min(min, max), Math.max(min, max)];
    }
    if (value && typeof value === "object") {
      const min = Number(value.min ?? value.low ?? value[0]);
      const max = Number(value.max ?? value.high ?? value[1]);
      if (Number.isFinite(min) && Number.isFinite(max) && min !== max) return [Math.min(min, max), Math.max(min, max)];
    }
    return null;
  }

  function formatFps(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.round(number).toLocaleString("en-IN") : "—";
  }

  function makeStat(label, value) {
    const box = document.createElement("div");
    box.className = "fps-result-stat";
    const small = document.createElement("span");
    small.textContent = label;
    const strong = document.createElement("strong");
    strong.textContent = value;
    box.append(small, strong);
    return box;
  }

  function renderResult(game, result, errorMessage) {
    const card = document.createElement("article");
    card.className = "fps-result-card";
    const top = document.createElement("div");
    top.className = "fps-result-card-top";
    const title = document.createElement("h4");
    title.textContent = game.name;
    const badge = document.createElement("span");
    badge.className = "fps-source-badge" + (errorMessage ? " is-error" : "");
    badge.textContent = errorMessage ? "NO RESULT" : sourceLabel(result);
    top.append(title, badge);
    card.append(top);

    if (errorMessage) {
      const error = document.createElement("p");
      error.className = "fps-result-error";
      error.textContent = errorMessage;
      card.append(error);
      return card;
    }

    const main = document.createElement("div");
    main.className = "fps-result-main";
    const number = document.createElement("strong");
    number.textContent = formatFps(result.fps);
    const unit = document.createElement("span");
    unit.textContent = "AVG FPS";
    main.append(number, unit);
    card.append(main);

    const range = safeRange(result.fps_range) || safeRange([result.fps_min, result.fps_max]);
    if (range) {
      const rangeText = document.createElement("p");
      rangeText.className = "fps-range-note";
      rangeText.textContent = "Estimate interval: " + formatFps(range[0]) + "–" + formatFps(range[1]) + " FPS";
      card.append(rangeText);
    } else if (Number.isFinite(Number(result.expected_error_pct)) && Number(result.expected_error_pct) > 0) {
      const rangeText = document.createElement("p");
      rangeText.className = "fps-range-note";
      rangeText.textContent = "Expected model error: about " + Math.round(Number(result.expected_error_pct)) + "%";
      card.append(rangeText);
    }

    const stats = document.createElement("div");
    stats.className = "fps-result-stats";
    const low = result.fps_1pct_low ?? result.low1;
    if (low !== undefined && low !== null) stats.append(makeStat("1% LOW", formatFps(low) + " FPS"));
    const verdict = result.verdict && (result.verdict.text || result.verdict.key || result.verdict);
    if (verdict) stats.append(makeStat("VERDICT", String(verdict).replace(/[-_]/g, " ").toUpperCase()));
    if (result.bottleneck && result.bottleneck.limited_by) {
      const pct = Number(result.bottleneck.pct);
      stats.append(makeStat("LIMIT", String(result.bottleneck.limited_by).toUpperCase() +
        (Number.isFinite(pct) ? " · " + Math.round(pct) + "%" : "")));
    }
    if (result.confidence) stats.append(makeStat("CONFIDENCE", String(result.confidence).toUpperCase()));
    if (stats.childElementCount) card.append(stats);

    const settings = document.createElement("p");
    settings.className = "fps-result-settings";
    settings.textContent = (result.resolution || result.res || $("fps-resolution").value) + " · " +
      (result.preset || $("fps-preset").value).toUpperCase() + " preset · " +
      (result.gpu && result.gpu.name ? result.gpu.name : getSelectedOption("gpu").name);
    card.append(settings);

    const url = typeof result.url === "string" && /^https:\/\/fpshq\.com\//i.test(result.url)
      ? result.url
      : "https://fpshq.com/en/api-docs/";
    const sourceLink = document.createElement("a");
    sourceLink.className = "fps-source-link";
    sourceLink.href = url;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Source: FPSHQ ↗";
    card.append(sourceLink);
    return card;
  }

  async function requestGameResult(game, gpuSlug, cpuSlug, resolution, preset) {
    const gameSlug = await resolveGameSlug(game);
    const params = new URLSearchParams({
      game: gameSlug,
      gpu: gpuSlug,
      res: resolution,
      preset,
      lang: "en"
    });
    if (cpuSlug) params.set("cpu", cpuSlug);
    const payload = await apiGet("/fps?" + params.toString());
    const result = getResultObject(payload);
    if (!result || !Number.isFinite(Number(result.fps))) {
      throw new Error(result && (result.message || result.error) || "FPSHQ did not return an FPS value for this game and GPU.");
    }
    return result;
  }

  async function runEstimates() {
    if (isRunning) return;
    const cpu = getSelectedOption("cpu");
    const gpu = getSelectedOption("gpu");
    if (!gpu) {
      setStatus("Choose a GPU in PC Builder first.", true);
      return;
    }
    const selected = Array.from(selectedGames.values());
    if (!selected.length) {
      setStatus("Select at least one game.", true);
      return;
    }

    isRunning = true;
    updateSelectionCount();
    $("fps-run").textContent = "Calculating…";
    setStatus("Matching your graphics card and requesting " + selected.length + " game results…");
    setResultStatus("RUNNING");

    const results = document.createElement("div");
    results.className = "fps-results-grid";
    $("fps-results").replaceChildren(results);

    try {
      gpuLookupLabel = "";
      cpuLookupLabel = "";
      const gpuSlug = await resolveGpuSlug(gpu);
      const cpuSlug = await resolveCpuSlug(cpu);
      const resolution = $("fps-resolution").value;
      const preset = $("fps-preset").value;

      setStatus("GPU matched: " + gpuLookupLabel + ". Calculating " + selected.length + " games…");
      const outcomes = await Promise.all(selected.map(async game => {
        try {
          const result = await requestGameResult(game, gpuSlug, cpuSlug, resolution, preset);
          return { game, result };
        } catch (error) {
          return { game, error: error.message };
        }
      }));

      outcomes.forEach(outcome => {
        results.append(renderResult(outcome.game, outcome.result || {}, outcome.error));
      });
      const successes = outcomes.filter(item => item.result).length;
      const cpuNote = cpuSlug ? "CPU match: " + cpuLookupLabel + "." : "CPU correction unavailable; results may be GPU-focused.";
      setStatus(successes + " of " + outcomes.length + " results loaded. " + cpuNote);
      setResultStatus(successes + " / " + outcomes.length, successes === 0);
    } catch (error) {
      setStatus("Could not run the FPS estimator: " + error.message, true);
      setResultStatus("ERROR", true);
      const message = document.createElement("div");
      message.className = "empty-state";
      message.textContent = error.message;
      $("fps-results").replaceChildren(message);
    } finally {
      isRunning = false;
      $("fps-run").textContent = "Estimate FPS for selected games";
      updateSelectionCount();
    }
  }

  function init() {
    if (!$("game-fps")) return;
    observeBuildSelectors();
    $("fps-game-search").addEventListener("input", handleGameSearch);
    $("fps-select-top").addEventListener("click", () => {
      selectedGames = new Map(games.slice(0, Math.min(5, GAME_LIMIT)).map(game => [game.key, game]));
      renderGameList();
      setStatus("Selected five popular games.");
    });
    $("fps-clear-games").addEventListener("click", () => {
      selectedGames.clear();
      renderGameList();
      setStatus("Game selection cleared.");
    });
    $("fps-run").addEventListener("click", runEstimates);
    $("fps-resolution").addEventListener("change", () => setStatus("Resolution changed. Run the estimator again."));
    $("fps-preset").addEventListener("change", () => setStatus("Graphics preset changed. Run the estimator again."));
    loadPopularGames();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
