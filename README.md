# PCForge 2.0

India-focused PC planning prototype: assemble a parts list, check basic compatibility, save retailer price observations, and view sourced GPU benchmark context.

> **Accuracy first:** PCForge does not fetch live retailer prices and does not predict per-game FPS for arbitrary CPU/GPU combinations. Price observations are entered by the user. Performance figures appear only where a matching published benchmark record is included, and describe the publisher's GPU testbed rather than your complete PC.

## Current features

- CPU, GPU, motherboard platform, memory, storage, PSU, case and cooler selection.
- 48 GPU options matching the source benchmark hierarchy.
- Basic CPU socket and memory-generation compatibility checks.
- Explicit warnings where validation requires exact model-level dimensions, connector maps, BIOS data or electrical specifications.
- Manual component price observations in INR with retailer name, product URL and date checked.
- Price notes saved only in the current browser using local storage.
- A partial price subtotal that includes only selected components with a saved price note.
- Sourced 11-game geometric-mean GPU suite results and relative hierarchy indices at 1080p, 1440p and 4K.
- Responsive desktop and mobile layout.

## Performance data: what the numbers mean

The bundled data is from Tom's Hardware's [GPU Benchmarks Hierarchy 2026](https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html), last updated **18 November 2026**. Its 2026 raster test suite comprises 11 games. The FPS score is the geometric mean (equal weighting) across those titles. The publisher tests at 1080p, 1440p and 4K using a mix of high and ultra settings, depending on the game. The raster table includes native-rendered results without upscaling or frame generation and gives a percentage index alongside suite-level FPS. The test platform uses an AMD Ryzen 7 9800X3D.

PCForge shows these published suite-level FPS results and relative indices for GPUs with a matching record in `data/benchmarks.json`. They are not per-game FPS, not 1% lows and not a prediction for the selected CPU/GPU build. CPU, memory, software versions and settings in a user's build may differ. The source hierarchy covers 48 GPUs; this repository includes those 48 table entries. Check the linked source for any later revisions before relying on a record.

## Indian component pricing

PCForge does not currently integrate retailer APIs. Enter a price only after checking the exact product listing. Each manual note contains the selected catalogue part, INR price, retailer, product URL and date checked. Notes remain in this browser; they are not synced to GitHub.

The displayed total is a **known-price subtotal**, not a full build quote. It excludes parts without saved observations and may not include shipping, checkout changes, taxes or other fees. Always verify availability, exact variant and final checkout price with the seller.

Price discovery references:

- [PCSpecs price tracker](https://pcspecs.in/price-tracker) and [collection methodology](https://pcspecs.in/methodology).
- [PriceRig](https://pricerig.in/) and its [price report](https://pricerig.in/price-report).
- [PC Part Hunt](https://pcparthunt.com/) and its [methodology](https://pcparthunt.com/methodology).
- [PCPartsPicker India](https://cdn.pcpartspicker.in/parts/).

These are external references, not authorised data feeds for PCForge. Automated integrations require documented API access or permission and must comply with current terms, attribution, rate limits and caching rules.

## Run locally

The benchmark catalogue is loaded with `fetch()`, so serve the project over HTTP rather than opening `index.html` via `file://`.

```bash
git clone https://github.com/Shesha-007/PCForge2.git
cd PCForge2
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

## Repository structure

```text
PCForge2/
├── index.html
├── styles.css
├── app.js
├── data/
│   └── benchmarks.json
└── docs/
    └── data-sourcing.md
```

## Roadmap

1. Expand the catalogue with exact manufacturer part numbers and validated specifications for all component categories.
2. Integrate retailer prices only through authorised feeds; retain capture time, seller, stock and exact SKU matching.
3. Add source-backed per-game test records with CPU/testbed, game version, preset, RT/upscaling state, average FPS, 1% low, date and URL.
4. Improve model-level checks for BIOS support, chipset, form factor, cooler/radiator fit, GPU length, PSU connectors and power headroom.
5. Add automated tests for price freshness, partial totals, compatibility and benchmark selection.
6. Add build export and optional server-backed synchronisation.

## Data integrity rules

- Never label manual or cached records as live.
- Never convert generic GPU scores into invented per-game FPS.
- Display source, test setup, date and scope for benchmark records.
- Treat missing data as unknown, not as compatible or zero.
- Keep retailer price observations separate from benchmark measurements.

## License

No license is currently declared. Add a license before inviting external reuse or redistribution.
