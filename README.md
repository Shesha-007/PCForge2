# PCForge 2.0

A browser-based PC building and gaming-performance planning tool focused on the Indian market.

> **Data integrity notice:** The current application is a prototype. Its bundled component prices and FPS figures are sample/demo values, not live retailer quotes or verified game benchmarks. Do not use them as a purchasing recommendation.

## Current capabilities

- Select a CPU, GPU, memory kit and storage device.
- Choose resolution and graphics preset.
- View a prototype cost total and illustrative performance score.
- Generate a random sample configuration.
- View illustrative per-game FPS outputs.

## Accuracy and limitations

The prototype uses fixed JavaScript arrays for hardware specifications and prices. It estimates FPS using a generic weighted CPU/GPU score and applies the same game multipliers to every build. It does not model a real game benchmark suite, 1% lows, CPU bottlenecks by game, memory speed/timings, power limits, thermals, drivers, upscaling, ray tracing, or frame generation.

The current fixed INR 11,500 allowance for motherboard, PSU, case and cooler is not a component quote. The displayed total is therefore incomplete.

Until validated data sources are integrated, treat all figures as demo-only.

## PCForge 2.0 roadmap

1. Replace demo catalogue rows with sourced Indian component records. Store exact model/SKU, retailer, product URL, price in INR, stock status, capture timestamp and source attribution.
2. Add an explicit price status: live, observed, manual or demo. Never describe cached/manual data as live.
3. Build a benchmark dataset keyed by exact GPU, CPU, game, resolution, preset, API, upscaling and ray-tracing settings, test platform, average FPS, 1% low, source URL and test date.
4. Display measured results separately from estimates. Where no matching benchmark exists, show 'No verified result' instead of inventing a number.
5. Add compatibility validation for CPU socket, motherboard socket/chipset, memory generation, board form factor, case clearance, GPU length, PSU connectors and estimated system power.
6. Add tests for price aggregation, compatibility rules, missing data and benchmark selection.
7. Improve accessibility, mobile layout, error states and build export.

## Data sources and attribution

Potential sources to evaluate before integration:

- [PCPartsPicker India](https://cdn.pcpartspicker.in/parts/)
- [PriceRig](https://pricerig.in/)
- [PC Part Hunt](https://pcparthunt.com/)
- [PCSpecs price tracker](https://pcspecs.in/price-tracker)
- [FPSHQ open datasets](https://fpshq.com/en/data/) - verify the current CC BY 4.0 attribution requirements before reuse.
- [Tom's Hardware GPU hierarchy](https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html) - useful benchmark context; respect publisher terms.

These are candidate references, not confirmed APIs or permission to scrape. Before integration, verify current terms, API availability, rate limits, attribution rules and permitted caching. Prefer official APIs, licensed datasets or manually curated source-linked records.

## Running locally

No build step is required for the current single-file prototype.

1. Clone or download the repository.
2. Open index.html in a modern browser.
3. Select components and try the simulation.

For a local development server, use VS Code Live Server or run:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Current repository structure

```text
PCForge2/
├── index.html
└── README.md
```

This describes the current repository, not the proposed future architecture.

## Contribution principles

- Keep source URLs and timestamps with external data.
- Do not invent prices, availability or FPS values.
- Label estimated outputs and show their methodology.
- Keep retailer data separate from benchmark data.
- Add tests when calculation or compatibility logic changes.

## License

No license is currently declared. Do not assume the code is open for reuse until a license is added by the repository owner.
