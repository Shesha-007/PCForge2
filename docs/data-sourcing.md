# Data sourcing and accuracy policy

## Indian component prices

PCForge stores user-entered price observations locally in the browser. A record contains a selected catalogue item, INR amount, retailer, product URL and date checked. It is not a live feed and is not committed to the repository.

Public Indian price-discovery references:

- [PCSpecs price tracker](https://pcspecs.in/price-tracker) and [collection methodology](https://pcspecs.in/methodology). PCSpecs describes its use of retailer catalogue feeds and page checks, in-stock filtering, product-variant matching and offer freshness rules.
- [PriceRig](https://pricerig.in/) and its [price report](https://pricerig.in/price-report). PriceRig publishes tracked listings and comparison snapshots; its report explains that the observed sample is not the entire market.
- [PC Part Hunt](https://pcparthunt.com/) and its [editorial methodology](https://pcparthunt.com/methodology). It describes the Indian stores it checks, price/stock freshness, matching rules and limitations.

These references are for users to inspect, not confirmed APIs or permission for PCForge to scrape. Before automated ingestion, verify and comply with current site terms, documented API availability, rate limits, attribution and caching permissions. Prefer authorised feeds or licensed datasets.

For each future offer, retain exact model and manufacturer part number/SKU, seller, product URL, displayed INR price, stock state, capture timestamp, GST treatment where known, delivery/coupon exclusions where known, source attribution and product-match confidence. Do not silently reuse stale data as current. The retailer's checkout amount and availability are final.

## Gaming benchmarks

The bundled records come from Tom's Hardware's [GPU Benchmarks Hierarchy 2026](https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html). The page displays **24 June 2026** as its last-updated date. The raster score is the geometric mean (equal weighting) of 11 games. It is native rendering without upscaling or frame generation, across 1080p, 1440p and 4K using a mix of high and ultra settings depending on the game. The latest described testbed uses an AMD Ryzen 7 9800X3D and 32GB DDR5-6000 CL30.

The bundled records cover GeForce RTX 4070 SUPER, Radeon RX 7800 XT and Radeon RX 7900 XTX. Each record contains suite-level geometric-mean FPS and a relative percentage using the GeForce RTX 5090 as the 100% reference. These are published testbed measurements, not per-game FPS or a prediction for the user's selected CPU/GPU build. The app currently does not show per-game FPS or 1% lows.

Future per-game records must identify the GPU, CPU/testbed, game and version, resolution, preset, ray-tracing status, upscaling/frame-generation settings, average FPS, 1% low, test date and source URL. Never turn a generic relative GPU index into individual game FPS. If a matching source record is absent, show no verified result.

## Data classifications

- `manual-observation`: manually entered price from a retailer page;
- `published-benchmark`: measured result published by a named test source;
- `live-api`: authorised, documented API response with timestamp and stock state;
- `demo`: illustrative data only; never a purchase recommendation.

All UI labels must reflect the actual class, scope and freshness of the record.
