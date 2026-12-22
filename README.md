# AVL Final Bench

[Open the interactive exhibition](https://bench.nannlabs.com/) · [Benchmark workspace](https://github.com/nannnannan/avl-tsc)

This is the English exhibition for AVL Final Bench. The gallery covers six algorithm tasks and four strategy arenas. Each challenge has a short brief, an explanation of its scoring rules, a self-contained interactive example and a link to the full specification.

## Run locally

Open `index.html` or serve this directory through a local static server. The browser uses local JavaScript, fonts and WebP images. No package installation or build step is needed. The share button copies a link to the public site.

For a portable edition, run `node scripts/offline.mjs` from the repository root. This creates a single `.work/AVL Final Bench.html` with all ten demos, images, fonts and public measurements embedded. GitHub links still require a connection.

## Check the examples

With a recent Node.js version, run `node scripts/check.mjs`. It checks task coverage, sample measurements, program bounds, cache traces, rewrite rules and routing.

The Data Lab uses 48 **public** binary samples from [The Compression Singularity](https://github.com/nannnannan/avl-tsc/tree/32da3f53dc163e90d2bd4eade87e16ce2e751456/compression_singularity/data/samples). To reproduce the numbers, run `node scripts/measure.mjs /path/to/avl-tsc` using the corresponding workspace checkout. The script writes `assets/samples.js`. Each record includes a preview of its first 4,096 bits. The byte histogram, longest run and shifted comparisons use the entire sample.

## Interpretation

The interactive examples isolate a mechanic from each challenge. The sonar target stays still, the bit machine has browser-safe limits, and the resource and market simulations use illustrative parameters. The contestant workspace defines the actual rules. Official test data and model evaluations are still in development. Only the six algorithm tasks contribute to the algorithm score.

## Credits

The benchmark and challenge material come from AVL. The visual series was created for this exhibition using image generation, with an original interface, particle effects and interactive studies. Manrope, Sora and IBM Plex Mono are served locally. Their SIL Open Font License texts are included in `assets/fonts/`.
