# Pixetronics hardware data sourcing and accuracy policy

## Local hardware catalogue

`data/hardware.json` is a curated desktop PC catalogue covering CPU, GPU, motherboard, memory, storage, PSU, case and CPU cooler categories. Its purpose is to provide useful selectable models and compatibility metadata; it is not a complete global retail SKU export.

Manufacturer sources are preferred for technical specifications. Records marked `manufacturer` link to model-level product specifications; records marked `manufacturer-family` link to a product-family specification page; records marked `India-catalogue-index` are discovery entries and require a manufacturer model page, exact SKU or support-list check before relying on all dimensions or compatibility fields.

GPU catalogue rows are GPU family/reference records aligned with the separate benchmark hierarchy. A board-partner card may have a different cooler, length, power limit, clock, connector layout or even memory variant. Do not treat reference-family data as the full physical specification of a retail card.

## Indian product discovery

PCSpecs publishes indexed Indian hardware directories. Its directory pages show large and changing catalogue counts by category. Pixetronics links to these pages for additional discovery rather than copying their entire catalogue or using their prices as a live feed.

- [Processors](https://pcspecs.in/hardwaredb/cpu)
- [Graphics cards](https://pcspecs.in/hardwaredb/gpu)
- [Motherboards](https://pcspecs.in/hardwaredb/motherboard)
- [Memory](https://pcspecs.in/hardwaredb/memory)
- [Storage](https://pcspecs.in/hardwaredb/storage)
- [Power supplies](https://pcspecs.in/hardwaredb/psu)
- [CPU coolers](https://pcspecs.in/hardwaredb/cooler)
- [Cases](https://pcspecs.in/hardwaredb/case)

These are external browsing links, not a documented API or permission to scrape. Before adding automated ingestion, verify the provider's current terms, documented API, rate limits, attribution and caching permissions. Prefer authorized or licensed data sources.

## Price notes

No prices are stored in the hardware catalogue. Users can add a manual price observation containing component ID, price in INR, retailer, product-page URL and date checked. Notes are stored in browser local storage and are not uploaded to GitHub. They are not live quotes. Always verify stock, exact SKU, shipping, GST treatment and final checkout price.

## CPU and motherboard compatibility

Socket and memory-family checks are preliminary. The same socket can still require a specific BIOS version or CPU support list. Memory speed may depend on CPU memory controller, board layout, DIMM population and memory QVL. Users must check the board manufacturer's exact CPU support list, BIOS version and QVL.

## Physical and electrical compatibility

Case support for a motherboard form factor does not guarantee GPU length, radiator, cooler height or cable clearance. PSU wattage alone does not verify transient capacity, connector availability, quality or compatibility. Exact model-level dimensions and connector tables are required before marking these checks fully passed.

## Benchmarks

The benchmark dataset is separate from hardware specifications and price observations. A multi-game geometric-mean suite FPS is not per-game FPS and is not a prediction of a selected CPU/GPU build. Add per-game benchmark rows only when the exact test setup, game/version, resolution, preset, RT/upscaling state, average FPS, 1% low, test date and source URL are traceable.

## Data labels

- `manufacturer`: direct manufacturer model-level specification;
- `manufacturer-family`: official product-family page; exact retail SKU may vary;
- `India-catalogue-index`: Indian listing directory reference; exact manufacturer SKU must be checked;
- `manual-observation`: user-entered price record;
- `published-benchmark`: benchmark measurement published by a named testing source.

Never present missing data as zero, compatible, in-stock or currently priced.


## Per-game FPS menu

Pixetronics' Game FPS menu uses the public FPSHQ API:
- API documentation: https://fpshq.com/api/
- Data and license: https://fpshq.com/en/data/
- License: Creative Commons Attribution 4.0 (CC BY 4.0); attribution and source links are displayed beside the estimator and each result.

The menu uses the current public API's `/games?q=` and `/gpus?q=` search endpoints to resolve game and GPU slugs, then requests a result for the selected game, GPU, optional CPU, resolution and graphics preset. It labels each result as a measured benchmark, review-data aggregate or FPSHQ model estimate using the API's source and basis fields. Uncertainty ranges, 1% lows and CPU bottleneck notes are shown only when returned by the API.

These results are not live tests performed on the visitor's PC. CPU correction is included only when the API matches the selected processor; otherwise the result should be treated as GPU-focused. Actual performance varies with exact board model and power limit, cooling, memory, drivers, game version, settings and scene.


## Current Game FPS API integration

Pixetronics uses FPSHQ's documented public API base URL: `https://fpshq.com/api/v1/`.

The documented endpoints used by the Game FPS menu are:
- `GET /search?q={name}&type=game&limit=10` to find a game's slug;
- `GET /search?q={name}&type=gpu&limit=10` and `type=cpu` to match the selected hardware;
- `GET /fps?game={slug}&gpu={slug}&cpu={slug}&res={resolution}&preset={preset}` to request FPS data. The CPU parameter is optional.

The interface lists 48 curated popular titles locally and also searches FPSHQ's broader game catalogue as the user types. It allows up to 24 games per comparison run. A local title returns an FPS result only when FPSHQ can resolve that title and the selected GPU. Results use FPSHQ's documented `source` field to distinguish benchmark data from model predictions, and show the 1% low, FPS range and result URL when returned.

FPSHQ documents browser CORS access without an API key, a fair-use rate of about 60 requests per minute, one-hour response caching and CC BY 4.0 attribution. Each result links to its FPSHQ source page; model predictions are labelled as estimates.
