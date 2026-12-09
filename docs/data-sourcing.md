# Data sourcing and accuracy policy

## Indian component prices

PCForge stores user-entered price observations locally in the browser. A record contains a selected catalogue item, INR amount, retailer, product URL and date checked. It is not a live feed and is not committed to the repository.

Public Indian price-discovery references:

- [PCSpecs price tracker](https://pcspecs.in/price-tracker) and [collection methodology](https://pcspecs.in/methodology).
- [PriceRig](https://pricerig.in/) and its [price report](https://pricerig.in/price-report).
- [PC Part Hunt](https://pcparthunt.com/) and its [methodology](https://pcparthunt.com/methodology).
- [PCPartsPicker India](https://cdn.pcpartspicker.in/parts/).

These references are for users to inspect, not confirmed APIs or permission for PCForge to scrape. Before automated ingestion, verify and comply with current site terms, documented API availability, rate limits, attribution and caching permissions. Prefer authorised feeds or licensed datasets.

For each future offer, retain exact model and manufacturer part number/SKU, seller, product URL, displayed INR price, stock state, capture timestamp, GST treatment where known, delivery/coupon exclusions where known, source attribution and product-match confidence. Do not silently reuse stale data as current. The retailer's checkout amount and availability are final.

## Gaming benchmarks

The bundled records come from Tom's Hardware's [GPU Benchmarks Hierarchy 2026](https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html), last updated **18 November 2026**. The 2026 raster test suite comprises 11 games, and the FPS score is the geometric mean (equal weighting) of those titles. Tom's Hardware tests at 1080p, 1440p and 4K using a mix of high and ultra settings depending on the game. The raster table includes native-rendered results without upscaling or frame generation. The testbed uses an AMD Ryzen 7 9800X3D.

The table reports suite-level geometric-mean FPS and relative percentages. The hierarchy lists 48 GPUs, and the bundled JSON includes those 48 raster results. These are published testbed measurements, not per-game FPS, not 1% lows and not a prediction for the user's selected CPU/GPU build. For source details and any subsequent revisions, consult the original article.

Future per-game records must identify the GPU, CPU/testbed, game and version, resolution, preset, ray-tracing status, upscaling/frame-generation settings, average FPS, 1% low, test date and source URL. Never turn a generic relative GPU index into individual game FPS. If a matching source record is absent, show no verified result.

## Data classifications

- `manual-observation`: manually entered price from a retailer page;
- `published-benchmark`: measured result published by a named test source;
- `live-api`: authorised, documented API response with timestamp and stock state;
- `demo`: illustrative data only; never a purchase recommendation.

All UI labels must reflect the actual class, scope and freshness of the record.
