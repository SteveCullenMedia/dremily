# Font-matching scores

Method: each candidate was rendered in Chromium at the artwork's cap height, each letter aligned to the matching letter cropped from `reference/brand/office-door-sign.png`, and the overlap (intersection over union, 1.0 = identical) measured. `ink` = black area relative to the artwork (weight indicator), `width` = mean letter width relative to the artwork.

## Wordmark capitals "DR. EMILY" (per-letter overlap)

| Font | Weight | Mean | D | R | . | E | M | I | L | Y | ink | width |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| playfair-display | 500 | **0.840** | 0.88 | 0.81 | 0.91 | 0.70 | 0.87 | 0.91 | 0.85 | 0.79 | 0.93 | 0.93 |
| playfair-display | 600 | **0.830** | 0.90 | 0.82 | 0.76 | 0.73 | 0.85 | 0.91 | 0.85 | 0.81 | 1.08 | 0.95 |
| libre-bodoni | 400 | **0.825** | 0.83 | 0.88 | 0.94 | 0.78 | 0.55 | 0.94 | 0.89 | 0.79 | 1.01 | 1.01 |
| bodoni-moda | 600 | **0.820** | 0.73 | 0.89 | 0.82 | 0.74 | 0.82 | 0.94 | 0.88 | 0.74 | 0.97 | 0.98 |
| libre-bodoni | 500 | **0.813** | 0.88 | 0.84 | 0.79 | 0.83 | 0.56 | 0.90 | 0.89 | 0.82 | 1.13 | 1.02 |
| cormorant | 700 | **0.813** | 0.83 | 0.64 | 0.93 | 0.69 | 0.66 | 0.97 | 0.93 | 0.87 | 1.01 | 1.03 |
| noto-serif-display | 600 | **0.809** | 0.79 | 0.73 | 0.85 | 0.73 | 0.82 | 0.92 | 0.86 | 0.78 | 0.98 | 1.00 |
| libre-bodoni | 600 | **0.802** | 0.88 | 0.82 | 0.74 | 0.83 | 0.57 | 0.89 | 0.87 | 0.81 | 1.16 | 1.03 |
| noto-serif-display | 500 | **0.789** | 0.78 | 0.70 | 0.88 | 0.69 | 0.77 | 0.91 | 0.83 | 0.77 | 0.85 | 0.97 |
| playfair | 500 | **0.777** | 0.83 | 0.81 | 0.70 | 0.73 | 0.77 | 0.85 | 0.80 | 0.74 | 1.12 | 1.07 |
| bodoni-moda | 500 | **0.774** | 0.70 | 0.81 | 0.93 | 0.69 | 0.77 | 0.82 | 0.79 | 0.68 | 0.83 | 0.94 |
| playfair | 600 | **0.766** | 0.82 | 0.80 | 0.65 | 0.73 | 0.73 | 0.85 | 0.80 | 0.74 | 1.21 | 1.09 |
| eb-garamond | 500 | **0.763** | 0.64 | 0.67 | 0.94 | 0.65 | 0.76 | 0.84 | 0.82 | 0.79 | 1.02 | 1.06 |
| lora | 500 | **0.760** | 0.81 | 0.65 | 0.93 | 0.70 | 0.66 | 0.82 | 0.76 | 0.76 | 1.02 | 0.92 |
| gfs-didot | 400 | **0.757** | 0.76 | 0.62 | 0.95 | 0.74 | 0.69 | 0.81 | 0.73 | 0.76 | 0.90 | 0.98 |
| cormorant | 600 | **0.752** | 0.79 | 0.58 | 0.88 | 0.66 | 0.62 | 0.85 | 0.85 | 0.80 | 0.88 | 1.01 |
| noto-serif-display | 700 | **0.750** | 0.79 | 0.70 | 0.75 | 0.69 | 0.76 | 0.81 | 0.78 | 0.73 | 1.12 | 1.03 |
| playfair | 400 | **0.748** | 0.78 | 0.77 | 0.76 | 0.69 | 0.75 | 0.78 | 0.74 | 0.72 | 1.02 | 1.06 |
| libre-baskerville | 400 | **0.746** | 0.73 | 0.68 | 0.82 | 0.75 | 0.63 | 0.80 | 0.74 | 0.81 | 0.96 | 1.04 |
| dm-serif-display | 400 | **0.743** | 0.81 | 0.74 | 0.52 | 0.74 | 0.80 | 0.80 | 0.79 | 0.74 | 1.25 | 0.93 |
| prata | 400 | **0.741** | 0.75 | 0.77 | 0.62 | 0.70 | 0.77 | 0.79 | 0.77 | 0.75 | 0.79 | 0.94 |
| source-serif-4 | 400 | **0.741** | 0.79 | 0.75 | 0.78 | 0.71 | 0.65 | 0.79 | 0.75 | 0.72 | 1.12 | 1.02 |
| playfair-display | 400 | **0.740** | 0.74 | 0.71 | 0.92 | 0.64 | 0.72 | 0.76 | 0.74 | 0.69 | 0.78 | 0.90 |
| playfair-display-sc | 400 | **0.739** | 0.73 | 0.71 | 0.92 | 0.64 | 0.72 | 0.76 | 0.74 | 0.69 | 0.78 | 0.90 |
| eb-garamond | 600 | **0.739** | 0.69 | 0.65 | 0.73 | 0.64 | 0.79 | 0.82 | 0.80 | 0.79 | 1.20 | 1.08 |
| gloock | 400 | **0.737** | 0.71 | 0.74 | 0.69 | 0.73 | 0.66 | 0.86 | 0.81 | 0.68 | 1.10 | 1.00 |
| noto-serif-display | 400 | **0.718** | 0.74 | 0.63 | 0.84 | 0.62 | 0.68 | 0.80 | 0.74 | 0.69 | 0.75 | 0.94 |
| source-serif-4 | 600 | **0.709** | 0.78 | 0.74 | 0.58 | 0.69 | 0.69 | 0.77 | 0.73 | 0.70 | 1.40 | 1.05 |
| fraunces | 500 | **0.700** | 0.76 | 0.63 | 0.72 | 0.58 | 0.67 | 0.81 | 0.69 | 0.74 | 1.10 | 0.95 |
| fraunces | 400 | **0.695** | 0.72 | 0.61 | 0.88 | 0.56 | 0.64 | 0.77 | 0.66 | 0.72 | 0.95 | 0.92 |
| bodoni-moda | 400 | **0.682** | 0.67 | 0.72 | 0.72 | 0.63 | 0.68 | 0.72 | 0.70 | 0.60 | 0.72 | 0.93 |
| newsreader | 500 | **0.675** | 0.65 | 0.68 | 0.95 | 0.55 | 0.61 | 0.71 | 0.58 | 0.67 | 0.94 | 0.95 |
| cormorant | 500 | **0.665** | 0.73 | 0.53 | 0.69 | 0.59 | 0.59 | 0.73 | 0.74 | 0.71 | 0.75 | 1.00 |
| young-serif | 400 | **0.653** | 0.69 | 0.66 | 0.66 | 0.60 | 0.54 | 0.72 | 0.68 | 0.66 | 1.32 | 1.04 |
| abril-fatface | 400 | **0.645** | 0.69 | 0.63 | 0.55 | 0.67 | 0.64 | 0.68 | 0.67 | 0.65 | 1.48 | 0.98 |
| libre-caslon-display | 400 | **0.599** | 0.63 | 0.55 | 0.64 | 0.58 | 0.60 | 0.61 | 0.62 | 0.56 | 0.63 | 0.92 |
| instrument-serif | 400 | **0.427** | 0.25 | 0.41 | 0.60 | 0.40 | 0.25 | 0.58 | 0.46 | 0.46 | 0.61 | 0.70 |

## Name line "Emily Wojniak-Heselton, PhD" (whole line, uniform tracking fitted to the artwork width)

This whole-line score is a weak discriminator: with letters touching, a 2 px drift halves the overlap of a 11 px stem, and heavier faces score higher simply by covering more area. The decision was made on stem measurements and letterforms instead (see README): the artwork's stems are 11.3 px (l) and 12.5 px (D) at a 72.7 px cap height, which Playfair Display reaches at weight 510-530, and only Playfair Display reproduces the ball-terminal j and y, the a, k and the x-height together.

| Font | Weight | Overlap | Fitted tracking (em) | ink |
|---|---|---|---|---|
| dm-serif-display | 400 | 0.594 | -0.051 | 1.29 |
| fraunces | 600 | 0.587 | -0.077 | 1.28 |
| playfair-display | 700 | 0.581 | -0.055 | 1.28 |
| gloock | 400 | 0.573 | +0.000 | 1.05 |
| fraunces | 500 | 0.569 | -0.068 | 1.14 |
| prata | 400 | 0.568 | -0.012 | 0.77 |
| playfair-display | 600 | 0.560 | -0.048 | 1.14 |
| lora | 600 | 0.557 | -0.067 | 1.28 |
| cormorant | 700 | 0.554 | -0.037 | 0.96 |
| abril-fatface | 400 | 0.545 | -0.055 | 1.51 |
| source-serif-4 | 500 | 0.533 | -0.082 | 1.19 |
| source-serif-4 | 600 | 0.530 | -0.087 | 1.34 |
| libre-bodoni | 600 | 0.529 | -0.042 | 1.09 |
| libre-bodoni | 500 | 0.526 | -0.040 | 1.05 |
| libre-bodoni | 400 | 0.521 | -0.029 | 0.95 |
| lora | 500 | 0.517 | -0.075 | 1.17 |
| playfair-display | 500 | 0.502 | -0.055 | 1.05 |
| newsreader | 600 | 0.490 | -0.033 | 1.10 |
| newsreader | 500 | 0.489 | -0.023 | 0.94 |
| eb-garamond | 600 | 0.477 | -0.017 | 1.03 |
| eb-garamond | 700 | 0.473 | -0.027 | 1.17 |
| noto-serif-display | 700 | 0.465 | -0.074 | 1.17 |
| playfair | 600 | 0.450 | -0.093 | 1.16 |
| playfair | 500 | 0.433 | -0.092 | 1.07 |
| noto-serif-display | 600 | 0.430 | -0.062 | 1.01 |
| playfair-display | 400 | 0.424 | -0.049 | 0.90 |
| noto-serif-display | 500 | 0.388 | -0.051 | 0.87 |
| libre-caslon-display | 400 | 0.383 | +0.015 | 0.62 |
| young-serif | 400 | 0.383 | -0.047 | 1.17 |
| libre-baskerville | 400 | 0.370 | -0.061 | 0.90 |
| libre-baskerville | 500 | 0.363 | -0.070 | 1.03 |
| gfs-didot | 400 | 0.349 | -0.041 | 0.80 |
| bodoni-moda | 500 | 0.343 | -0.032 | 0.81 |
| bodoni-moda | 600 | 0.341 | -0.042 | 0.92 |
| bodoni-moda | 700 | 0.331 | -0.040 | 1.00 |

## Sans descriptor and URL (per-letter overlap, best size per font)

`combined` weights the descriptor and URL letters equally. Jost rows marked ss01 use its single-storey a alternate; plain "jost 400" uses the default double-storey a.

| Font | Weight | Combined | Descriptor | URL |
|---|---|---|---|---|
| jost (ss01) | 380 | **0.823** | 0.823 | 0.824 |
| outfit | 340 | **0.821** | 0.836 | 0.782 |
| jost (ss01) | 400 | **0.816** | 0.817 | 0.814 |
| jost (ss01) | 360 | **0.809** | 0.809 | 0.808 |
| outfit | 300 | **0.802** | 0.818 | 0.760 |
| afacad | 400 | **0.794** | 0.803 | 0.770 |
| jost | 400 | **0.784** | 0.772 | 0.814 |
| outfit | 400 | **0.776** | 0.778 | 0.771 |
| lexend | 300 | **0.769** | 0.772 | 0.759 |
| didact-gothic | 400 | **0.766** | 0.757 | 0.789 |
| kumbh-sans | 400 | **0.759** | 0.759 | 0.760 |
| league-spartan | 300 | **0.757** | 0.764 | 0.737 |
| league-spartan | 400 | **0.755** | 0.755 | 0.755 |
| figtree | 400 | **0.753** | 0.750 | 0.761 |
| urbanist | 400 | **0.740** | 0.757 | 0.696 |
| lexend | 400 | **0.738** | 0.732 | 0.753 |
| questrial | 400 | **0.731** | 0.734 | 0.723 |
| red-hat-display | 400 | **0.728** | 0.717 | 0.754 |
| josefin-sans | 400 | **0.704** | 0.707 | 0.695 |
| tenor-sans | 400 | **0.692** | 0.676 | 0.731 |
| poppins | 400 | **0.669** | 0.675 | 0.655 |
| raleway | 400 | **0.665** | 0.668 | 0.655 |
| kumbh-sans | 300 | **0.653** | 0.657 | 0.642 |
| montserrat | 400 | **0.649** | 0.660 | 0.619 |
| figtree | 300 | **0.645** | 0.638 | 0.662 |
| urbanist | 300 | **0.600** | 0.614 | 0.562 |
| poppins | 300 | **0.596** | 0.607 | 0.569 |
| josefin-sans | 300 | **0.596** | 0.604 | 0.578 |
| raleway | 300 | **0.520** | 0.519 | 0.524 |
| montserrat | 300 | **0.499** | 0.511 | 0.469 |
