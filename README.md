# PCForge 2.0

India-focused PC planning prototype: assemble a parts list, check basic compatibility, save retailer price observations, and view sourced GPU benchmark context.

> **Accuracy first:** PCForge does not fetch live retailer prices and does not predict per-game FPS for arbitrary CPU/GPU combinations. Price observations are entered by the user. Performance figures appear only where a matching published benchmark record is included, and describe the publisher's GPU testbed rather than your complete PC.

## Current features

- CPU, GPU, motherboard platform, memory, storage, PSU, case and cooler selection.
- Basic CPU socket and memory-generation compatibility checks.
- Explicit warnings where validation requires exact model-level dimensions, connector maps, BIOS data or electrical specifications.
- Manual component price observations in INR with retailer name, product URL and date checked.
- Price notes saved only in the current browser using local storage.
- A partial price subtotal that includes only selected components with a saved price note.
- Sourced multi-game GPU benchmark context at 1080p, 1440p and 4K for three cards.
- Responsive desktop and mobile layout.

## Performance data: what the numbers mean

The bundled data is from Tom's Hardware's [GPU Benchmarks Hierarchy 2026](https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html), whose page currently displays **24 June 2026** as its last-updated date. Its rasterisation score is the geometric mean (equal weighting) of 11 games. Testing uses native rendering without upscaling or frame generation, at 1080p, 1440p and 4K, with a mix of high and ultra settings depending on the game. The latest testbed described by the publisher uses a Ryzen 7 9800X3D and 32GB DDR5-6000 CL30 memory.

PCForge displays the suite-level geometric-mean FPS and the relative index (RTX 5090 = 100%) for the three GPU records in `data/benchmarks.json`: RTX 4070 SUPER, RX 7800 XT and RX 7900 XTX. These are published results from the source test platform, not a prediction for a particular game or the selected PC build. No per-game FPS or 1% lows are invented. GPUs without a bundled record show no result.

Check the linked source for later revisions before relying on any benchmark record.

## Indian component pricing

PCForge does not currently integrate retailer APIs. Enter a price only after checking the exact product listing. Each manual note contains the selected catalogue part, INR price, retailer, product URL and date checked. Notes remain in this browser; they are not synced to GitHub.

The displayed total is a **known-price subtotal**, not a full build quote. It excludes parts without saved observations and may not include shipping, checkout changes, or other fees. Always verify availability, exact variant and final checkout price with the seller.

Price discovery references:

- [PCSpecs price tracker](https://pcspecs.in/price-tracker) and [collection methodology](https://pcspecs.in/methodology).
- [PriceRig](https://pricerig.in/) and its [price report](https://pricerig.in/price-report).
- [PC Part Hunt](https://pcparthunt.com/) and its [editorial methodology](https://pcparthunt.com/methodology).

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

1. Expand the catalogue with exact manufacturer part numbers and validated specifications.
2. Integrate retailer prices only through authorised feeds; retain capture time, seller, stock and exact SKU matching.
3. Add source-backed per-game test records with CPU/testbed, game version, preset, RT/upscaling state, average FPS, 1% low, date and URL.
4. Improve compatibility checks for BIOS support, chipset, form factor, cooler/radiator fit, GPU length, PSU connectors and power headroom.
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
