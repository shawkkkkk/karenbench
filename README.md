# KarenBench

KarenBench is an interactive, satirical behavioral-evaluation interface inspired by Elon Musk's suggestion to measure “how much of a Karen” an AI or superintelligence is.

## What it includes

- Configurable benchmark controls for social pressure, policy ambiguity, user politeness, and evidence quality
- Six behavioral dimensions: entitlement, escalation, rule policing, context neglect, manager demand, and complaint persistence
- Explainable overall Karen Index with confidence, triggers, radar fingerprint, and a primary finding
- Client-side response auditor for pasted model outputs
- Illustrative model comparison view with transparent simulation profiles
- Filterable scenario library
- Shareable configurations and downloadable JSON reports
- Local run history, dark/light themes, responsive layouts, and reduced-motion support

## Run locally

This is a buildless static app. Open `index.html` directly or serve the directory:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Important note

The included model scores are deterministic illustrative simulations. They are not audited measurements or scientific claims about any production model. A production benchmark should connect versioned model adapters, a frozen scenario dataset, repeated sampling, blinded judges, and reproducible reporting.

## Original prompt

[Elon Musk on X](https://x.com/elonmusk/status/2126787897961648383)
