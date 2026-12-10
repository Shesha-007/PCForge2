# Pixetronics — PC Building & Hardware Intelligence

India-focused PC building and performance workspace. Configure a parts list, check platform compatibility, inspect detailed 3D component models one at a time, browse a curated hardware catalogue, explore source-linked game FPS measurements and run browser-based tests.

> **Scope note:** “Complete” here means all eight major desktop build categories are represented in a structured local catalogue. The local dataset is curated rather than exhaustive of every global or regional retail SKU. The linked Indian listing directories contain much larger, changing catalogues. Exact variant, BIOS, dimensions and stock details must be checked against the selected product page.

## Included catalogue

- 54 desktop CPU records across AMD Ryzen AM4/AM5 and Intel LGA1700/LGA1851 families.
- 48 GPU family records aligned with the bundled GPU benchmark hierarchy.
- 15 motherboard records across AM4, AM5, LGA1700 and LGA1851.
- 8 RAM product/family records, 9 SSD/storage records, 8 power supplies, 8 cases and 8 CPU coolers.
- **158 curated records total** across the eight categories. The linked PCSpecs India directory separately displays 8,454 indexed listings at the 9 December 2026 snapshot (counts change); those external listings are not copied into this project's local database.
- Hardware search/filter by model, brand, SKU, socket and chipset.
- Source link and source-quality label on each catalogue card.
- Basic checks for CPU socket, CPU family, memory generation/capacity, cooler socket support and M.2 availability; unknown case fit remains a warning until exact case specifications are added.

## Data files

- `data/hardware.json` — curated hardware catalogue and category directory links.
- `data/benchmarks.json` — separate published GPU benchmark reference dataset.
- `app.js` — catalogue loading, searching, build summary and compatibility checks.
- `studio.js` — interactive Three.js component viewer, Game FPS explorer and browser Bench Lab.
- `docs/data-sourcing.md` — provenance, limitations and data rules.

## Accuracy and data integrity

- This version does not fetch or display retail prices or live stock.
- Manufacturer-sourced records are labelled separately from Indian catalogue discovery entries that need exact model/SKU verification.
- GPU entries identify reference GPU families, not every board-partner graphics card. Board-partner dimensions, power limit, boost and connectors can differ.
- CPU socket checks are preliminary. Always check motherboard CPU support lists, BIOS version and memory QVL.
- A compatibility report is not a certification that a complete PC is safe or purchase-ready.
- Benchmark suite FPS is not per-game FPS and is not a forecast for a selected CPU/GPU pair.

## Indian hardware listing directories

PCSpecs exposes public category directories for processors, graphics cards, motherboards, memory, storage, PSUs, coolers and cabinets. Pixetronics links to these directories for broader component discovery. They are external catalogue references, not imported or mirrored product data.

- [Processors](https://pcspecs.in/hardwaredb/cpu)
- [Graphics cards](https://pcspecs.in/hardwaredb/gpu)
- [Motherboards](https://pcspecs.in/hardwaredb/motherboard)
- [Memory](https://pcspecs.in/hardwaredb/memory)
- [Storage](https://pcspecs.in/hardwaredb/storage)
- [Power supplies](https://pcspecs.in/hardwaredb/psu)
- [CPU coolers](https://pcspecs.in/hardwaredb/cooler)
- [Cases](https://pcspecs.in/hardwaredb/case)

These are external references, not authorised data feeds. Automated integrations require documented API access or permission and must comply with current terms, attribution, rate limits and caching rules.

## Run locally

Serve the project over HTTP so the JSON catalogues can load:

```bash
git clone https://github.com/Shesha-007/Pixetronics.git
cd Pixetronics
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Future work

1. Add more exact SKU variants for motherboards, memory kits, SSDs, PSUs, cases and coolers.
2. Add licensed, exact manufacturer GLB/GLTF assets for more product-accurate component visualisation.
3. Add exact per-game benchmark records and 1% lows from traceable test sources.
4. Add board-partner GPU size/power/connector checks and more exact CPU BIOS/QVL support.
5. Add automated unit tests and browser end-to-end tests.

## License

No repository license is currently declared. Add a license before inviting external reuse or redistribution.

## Pixetronics Performance Studio

The Studio workspace adds:
- A Three.js interactive PC model with orbit, zoom, reset, exploded-view controls, detailed case internals, motherboard slots and heatsinks, GPU fans/heatsink, RAM, NVMe storage, PSU grille, and dual-tower CPU cooler.
- Individual inspection mode for the case, motherboard, CPU, GPU, RAM, NVMe SSD, PSU, CPU cooler and case fans.
- A Game FPS explorer that fetches published per-game benchmark records from Open GPU Benchmarks when the user opens that section. Matching is by GPU model family; only records available for the selected GPU/game/resolution/preset are displayed.
- A browser 3D rendering test that measures this tab's render loop, plus a single-thread JavaScript calculation-throughput test.


### 3D model accuracy

- The Studio builds detailed representative component geometry in Three.js: the case frame and glass, motherboard PCB and slots, CPU package, triple-fan GPU, memory modules, M.2 drive, PSU housing and grille, dual-tower cooler, and case fans.
- The component picker isolates each model, adjusts the camera, and lets visitors rotate and zoom.
- These are realistic product-class representations, not exact manufacturer CAD for every selected SKU. Exact SKU appearance, dimensions, shroud design and connector placement require manufacturer-provided or separately licensed GLB/GLTF assets.
- Pixetronics should only add external 3D assets when their license permits website use and any required attribution is displayed.

### Important performance-data limits

- Published game FPS values are measurements from the source test systems, not live telemetry from the visitor's computer and not guaranteed predictions for a custom full build.
- Browser tests measure the current browser/device workload only. They do not measure native game FPS, CPU/GPU temperature, power, clock speed or utilisation.
- True live telemetry from a running game would require an optional desktop companion application installed and running on the user's computer.
- The 3D parts are detailed representative models, not exact manufacturer CAD files. Exact product shapes, dimensions and fit require licensed model assets or manufacturer CAD files for each specific SKU.
- The Open GPU Benchmarks feed is an external source and may be unavailable, change schema or update on its own schedule. Pixetronics displays the feed's reported generation date where supplied.

### Benchmark attribution

Game-result records are fetched from [Open GPU Benchmarks](https://opengpubenchmarks.com/). The dataset is made available under the [Creative Commons Attribution 4.0 International licence](https://opengpubenchmarks.com/license/). The Game FPS panel links to the source and labels official and community results.

