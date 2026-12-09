# Data sourcing and accuracy policy

## Indian component prices

PCForge 2.0 stores user-entered price observations locally in the browser. Each record includes a component selection, price in INR, retailer name, product URL and date checked. The displayed build subtotal is explicitly partial and includes only selected components with a saved observation.

Potential Indian price discovery references:

- [PCSpecs price tracker](https://pcspecs.in/price-tracker) publishes price observations for Indian retailers and describes its sourcing and stock validation in its [methodology](https://pcspecs.in/methodology).
- [PC Part Hunt](https://pcparthunt.com/) publishes Indian retailer comparisons and explains its collection approach in its [editorial methodology](https://pcparthunt.com/methodology).
- [PriceRig](https://pricerig.in/) publishes Indian seller listings, stock observations and price history.
- [PCPartsPicker India](https://cdn.pcpartspicker.in/parts/) is another catalogue reference.

These are discovery references, not confirmed APIs or permission to scrape. Before automated ingestion, obtain permission or verify documented API terms, rate limits, attribution and caching rules. Use licensed or documented feeds where possible.

For each future offer, keep exact model and SKU, seller, exact product URL, displayed price in INR, stock status, capture timestamp, GST treatment where known, delivery/coupon exclusions, and source attribution. Never present a stale price as current. The retailer checkout amount is the final price to verify.

## Gaming benchmark data

The initial bundled reference comes from Tom's Hardware's [GPU Benchmarks Hierarchy 2026](https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html), updated 18 November 2026.

The listed figures are multi-game relative raster performance indices at native resolution and Ultra settings. The suite comprises 11 rasterization games; the GeForce RTX 5090 is the 100% reference. Tom's Hardware describes a Ryzen 7 9800X3D test platform with 32GB DDR5-6000 CL30 memory.

These percentages are not FPS and are not a measurement of the selected CPU/GPU combination. PCForge shows them only as GPU benchmark context.

For per-game FPS, require an identifiable published result with exact GPU, CPU or testbed, game/version, resolution, preset, ray-tracing status, upscaling/frame-generation status, average FPS, 1% low, test date and source URL. Do not turn a generic score into FPS using arbitrary multipliers. If no matching source exists, show no FPS result.

## Data classifications

- `manual-observation`: entered by the user from a retailer page;
- `published-benchmark`: published measured test from a named source;
- `live-api`: authorized documented API with timestamp and stock state;
- `demo`: illustrative data only, never a purchase recommendation.

The UI must accurately disclose the class and freshness of every displayed record.
