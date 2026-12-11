(() => {
  "use strict";

  const API_BASE = "https://fpshq.com/api/v1";
  const GAME_LIMIT = 6;
  const GAME_LIST_SIZE = 48;
  const $ = id => document.getElementById(id);
  let games = [];
  let selectedGames = new Set();
  let isRunning = false;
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
    const response = await fetch(API_BASE + path, {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "default"
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const message = payload && (payload.message || payload.error);
      throw new Error(message || "FPS service returned HTTP " + response.status + ".");
    }
    if (!payload || payload.ok === false) {
      throw new Error(payload && (payload.message || payload.error) || "FPS service returned an invalid response.");
    }
    return payload;
  }

  function extractRows(payload, keys) {
    if (Array.isArray(payload)) return payload;
    const containers = [payload, payload && payload.data, payload && payload.result];
    for (const container of containers) {
      if (!container) continue;
      if (Array.isArray(container)) return container;
      for (const key of keys) {
        if (Array.isArray(container[key])) return container[key];
        if (container[key] && Array.isArray(container[key].items)) return container[key].items;
        if (container[key] && Array.isArray(container[key].results)) return container[key].results;
      }
    }
    return [];
  }

  function cleanGame(item) {
    const name = item && (item.name || item.title || item.game_name);
    const slug = item && (item.slug || item.game_slug || item.id);
    if (!name || !slug) return null;
    return {
      name: String(name),
      slug: String(slug),
      year: item.year || item.release_year || "",
      rating: item.steam_rating || item.rating || ""
    };
  }

  function renderGameList() {
    const container = $("fps-game-list");
    if (!container) return;
    const query = $("fps-game-search").value.trim().toLowerCase();
    const visible = games
      .filter(game => game.name.toLowerCase().includes(query))
      .slice(0, GAME_LIST_SIZE);

    if (!visible.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = query ? "No games match that search." : "No games are available.";
      container.replaceChildren(empty);
      updateSelectionCount();
      return;
    }

    const nodes = visible.map(game => {
      const label = document.createElement("label");
      label.className = "fps-game-choice";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = game.slug;
      checkbox.checked = selectedGames.has(game.slug);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          if (selectedGames.size >= GAME_LIMIT) {
            checkbox.checked = false;
            setStatus("Select up to " + GAME_LIMIT + " games per run to keep requests light.", true);
            return;
          }
          selectedGames.add(game.slug);
        } else {
          selectedGames.delete(game.slug);
        }
        updateSelectionCount();
      });
      const copy = document.createElement("span");
      copy.className = "fps-game-choice-copy";
      const title = document.createElement("strong");
      title.textContent = game.name;
      const meta = document.createElement("small");
      meta.textContent = game.year ? "POPULAR TITLE · " + game.year : "POPULAR TITLE";
      copy.append(title, meta);
      label.append(checkbox, copy);
      return label;
    });

    container.replaceChildren(...nodes);
    updateSelectionCount();
  }

  function updateSelectionCount() {
    $("fps-selection-count").textContent = selectedGames.size + " / " + GAME_LIMIT + " selected";
    $("fps-run").disabled = selectedGames.size === 0 || isRunning || games.length === 0;
  }

  async function loadGames() {
    setStatus("Loading popular games from FPSHQ…");
    setResultStatus("LOADING");
    $("fps-game-list").replaceChildren();
    try {
      const payload = await apiGet("/games?page=1&per_page=100");
      const rows = extractRows(payload, ["games", "items", "results", "data"]);
      games = rows.map(cleanGame).filter(Boolean);
      if (!games.length) throw new Error("The game catalogue response did not contain a usable game list.");
      games = games.slice(0, GAME_LIST_SIZE);
      selectedGames = new Set(games.slice(0, Math.min(5, GAME_LIMIT)).map(game => game.slug));
      renderGameList();
      setStatus(games.length + " popular games loaded. Select up to " + GAME_LIMIT + " for each run.");
      setResultStatus("READY");
      renderInitialResults();
    } catch (error) {
      games = [];
      selectedGames.clear();
      renderGameList();
      setStatus("Could not load the game list: " + error.message + " Check your connection and refresh.", true);
      setResultStatus("UNAVAILABLE", true);
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "The FPS service is unavailable right now. Try refreshing the page later.";
      $("fps-results").replaceChildren(empty);
    }
  }

  function renderInitialResults() {
    const empty = document.createElement("div");
    empty.className = "empty-state fps-results-empty";
    empty.textContent = "Choose games on the left and select “Estimate FPS” to compare them with your current PC Builder configuration.";
    $("fps-results").replaceChildren(empty);
  }

  function normalizeHardwareName(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\b(nvidia|amd|intel|geforce|radeon|graphics card|graphics|processor|desktop|gpu|cpu)\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/\s+/g, " ");
  }

  async function resolveHardwareSlug(type, hardware) {
    if (!hardware) return null;
    try {
      const path = "/search?q=" + encodeURIComponent(hardware.name) +
        "&type=" + encodeURIComponent(type) + "&limit=10";
      const payload = await apiGet(path);
      const rows = extractRows(payload, [type + "s", "items", "results", "data"]);
      const wanted = normalizeHardwareName(hardware.name);
      const localId = String(hardware.id).toLowerCase();
      const exact = rows.find(item => {
        const name = item && (item.name || item.title || item.model);
        const slug = item && (item.slug || item.id);
        return normalizeHardwareName(name) === wanted || String(slug || "").toLowerCase() === localId;
      });
      const slug = exact && (exact.slug || exact.id);
      if (slug) {
        if (type === "gpu") gpuLookupLabel = exact.name || hardware.name;
        if (type === "cpu") cpuLookupLabel = exact.name || hardware.name;
        return String(slug);
      }
    } catch (error) {
      // The local catalogue IDs are slug-like; use them as a fallback if search is unavailable.
    }
    return String(hardware.id);
  }

  function sourceLabel(result) {
    const basis = String(result.basis || "").toLowerCase();
    const source = String(result.source || "").toLowerCase();
    if (basis.includes("measur")) return "Measured benchmark";
    if (basis.includes("aggregate")) return "Review-data aggregate";
    if (source.includes("benchmark") && !basis.includes("model")) return "Published benchmark";
    return "FPSHQ model estimate";
  }

  function safeRange(value) {
    if (!Array.isArray(value) || value.length < 2) return null;
    const min = Number(value[0]);
    const max = Number(value[1]);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return null;
    return [Math.min(min, max), Math.max(min, max)];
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

    const range = safeRange(result.fps_range);
    if (range) {
      const rangeText = document.createElement("p");
      rangeText.className = "fps-range-note";
      rangeText.textContent = "Model / result interval: " + formatFps(range[0]) + "–" + formatFps(range[1]) + " FPS";
      card.append(rangeText);
    } else if (Number.isFinite(Number(result.expected_error_pct)) && Number(result.expected_error_pct) > 0) {
      const rangeText = document.createElement("p");
      rangeText.className = "fps-range-note";
      rangeText.textContent = "Expected model error: about " + Math.round(Number(result.expected_error_pct)) + "%";
      card.append(rangeText);
    }

    const stats = document.createElement("div");
    stats.className = "fps-result-stats";
    if (result.fps_1pct_low !== undefined && result.fps_1pct_low !== null) {
      stats.append(makeStat("1% LOW", formatFps(result.fps_1pct_low) + " FPS"));
    }
    if (result.verdict) stats.append(makeStat("VERDICT", String(result.verdict).replace(/[-_]/g, " ").toUpperCase()));
    if (result.bottleneck && result.bottleneck.limited_by) {
      const limitedBy = String(result.bottleneck.limited_by);
      const pct = Number(result.bottleneck.pct);
      stats.append(makeStat("LIMIT", limitedBy.toUpperCase() + (Number.isFinite(pct) ? " · " + Math.round(pct) + "%" : "")));
    }
    if (stats.childElementCount) card.append(stats);

    const settings = document.createElement("p");
    settings.className = "fps-result-settings";
    settings.textContent = $("fps-resolution").value + " · " +
      $("fps-preset").value.toUpperCase() + " preset · " +
      (result.gpu && result.gpu.name ? result.gpu.name : getSelectedOption("gpu").name);
    card.append(settings);

    const sourceUrl = typeof result.url === "string" && /^https:\/\/fpshq\.com\//i.test(result.url)
      ? result.url
      : "https://fpshq.com/en/api-docs/";
    const sourceLink = document.createElement("a");
    sourceLink.className = "fps-source-link";
    sourceLink.href = sourceUrl;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Source & methodology ↗";
    card.append(sourceLink);

    return card;
  }

  async function runEstimates() {
    if (isRunning) return;
    const cpu = getSelectedOption("cpu");
    const gpu = getSelectedOption("gpu");
    if (!cpu || !gpu) {
      setStatus("Choose a CPU and GPU in PC Builder first.", true);
      return;
    }
    const selected = games.filter(game => selectedGames.has(game.slug));
    if (!selected.length) {
      setStatus("Select at least one game.", true);
      return;
    }
    if (selected.length > GAME_LIMIT) {
      setStatus("Select no more than " + GAME_LIMIT + " games per run.", true);
      return;
    }

    isRunning = true;
    updateSelectionCount();
    $("fps-run").textContent = "Calculating…";
    setStatus("Matching your hardware and requesting " + selected.length + " game results…");
    setResultStatus("RUNNING");
    const results = document.createElement("div");
    results.className = "fps-results-grid";
    $("fps-results").replaceChildren(results);

    gpuLookupLabel = "";
    cpuLookupLabel = "";
    let gpuSlug;
    let cpuSlug;
    try {
      [gpuSlug, cpuSlug] = await Promise.all([
        resolveHardwareSlug("gpu", gpu),
        resolveHardwareSlug("cpu", cpu)
      ]);
      const resolution = $("fps-resolution").value;
      const preset = $("fps-preset").value;
      const outcomes = await Promise.all(selected.map(async game => {
        const params = new URLSearchParams({
          game: game.slug,
          gpu: gpuSlug,
          res: resolution,
          preset
        });
        if (cpuSlug) params.set("cpu", cpuSlug);
        try {
          const payload = await apiGet("/fps?" + params.toString());
          const result = payload.data && typeof payload.data === "object" ? payload.data : payload;
          if (!Number.isFinite(Number(result.fps))) {
            throw new Error(result.message || "No FPS estimate is available for this game and GPU pair.");
          }
          return { game, result };
        } catch (error) {
          return { game, error: error.message };
        }
      }));

      outcomes.forEach(outcome => {
        results.append(renderResult(outcome.game, outcome.result || {}, outcome.error));
      });
      const successes = outcomes.filter(item => item.result).length;
      const cpuNote = cpuLookupLabel ? "CPU match included." : "CPU adjustment could not be matched; results may be more GPU-focused.";
      setStatus(successes + " of " + outcomes.length + " results loaded. " + cpuNote);
      setResultStatus(successes + " / " + outcomes.length);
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
    $("fps-game-search").addEventListener("input", renderGameList);
    $("fps-select-top").addEventListener("click", () => {
      selectedGames = new Set(games.slice(0, Math.min(GAME_LIMIT, games.length)).map(game => game.slug));
      renderGameList();
      setStatus("Selected the top " + selectedGames.size + " games in the current popularity list.");
    });
    $("fps-clear-games").addEventListener("click", () => {
      selectedGames.clear();
      renderGameList();
      setStatus("Game selection cleared.");
    });
    $("fps-run").addEventListener("click", runEstimates);
    $("fps-resolution").addEventListener("change", () => setStatus("Resolution changed. Run the estimator again to refresh results."));
    $("fps-preset").addEventListener("change", () => setStatus("Graphics preset changed. Run the estimator again to refresh results."));
    loadGames();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
