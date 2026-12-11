# MargRakshak AI
Developer: Sahil Jadhav

## Put it online
1. Create a GitHub repository with a `main` branch.
2. In Settings > Pages, set Source to **GitHub Actions**.
3. Unzip, then upload the contents of the `MargRakshak-AI` folder (Add file > Upload files).
4. The upload may skip the hidden `.github` folder. If so, use Add file > Create new file, name it `.github/workflows/pages.yml` and paste that file's text.
5. Open the Actions tab. When `deploy` is green, open the link shown in it.

## Test it
Search two Nashik places, switch priority and distance, then press "Explain with Gemma".
Gemma is genuinely running if the label says "Written by Gemma 3 270M" and DevTools > Network shows `model_q4.onnx_data` from Hugging Face (or the cache). The `gemma-check` job prints real output in Actions.

## Scoring (edit WEIGHTS in src/core.js)
Severity per blackspot (0 to 1): crashes .30, fatal .30, injuries .15 (log scaled to the dataset maximum), Risk Level .15, conditions .10 (bad pavement, missing signs, visibility 25 m or less, fog). Missing values are left out, not counted as zero.
Route exposure is the sum for blackspots inside the buffer. Low < 1, Moderate < 3, else High (chosen thresholds, not validated).
Balanced = half duration/longest + half exposure/highest.
Road Class, Collision Type, Crash Cause and Street Light are not scored.

## Limits
Internet is required. Nominatim: max 1 request/second across all users. OSRM demo server: non-commercial, no uptime promise. Gemma use is subject to https://ai.google.dev/gemma/terms ; weights are not included here.
