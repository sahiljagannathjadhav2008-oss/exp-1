# MargRakshak AI — Prototype 2

An interactive Nashik road-safety route comparison website. Prototype 2 adds a transparent risk-scoring engine over the supplied accident blackspot dataset.

**Developer:** Sahil Jadhav  
**Stack:** HTML, CSS, JavaScript, Leaflet, OpenStreetMap, Nominatim, OSRM  
**Dataset:** `data/blackspots_80.csv` (79 records, 18 columns)

## Features

- Interactive road and satellite map.
- Accident blackspot markers sourced from the supplied CSV.
- A-to-B location search and alternative road routes.
- Per-blackspot risk score using historical crash volume, fatality/injury rates, road surface, visibility, signage, lighting, fog/dust, crash cause, collision type, and dataset risk level.
- Departure time, weekday/weekend, and seasonal scenario controls.
- Route risk and safety index with an explanation of contributing locations.
- Safest, Fastest, and Balanced route priorities.
- Mobile-responsive interface.

## Run locally

Because the site fetches a CSV file, serve the project over HTTP rather than opening `index.html` directly. For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/MargRakshak-AI/` if the server was started in the parent directory, or `http://localhost:8000/` if started inside this folder.

## GitHub Pages

1. Upload the contents of this folder to the repository root.
2. Keep `.github/workflows/pages.yml` and `.nojekyll`.
3. In GitHub, open **Settings → Pages** and select **GitHub Actions** as the build/deployment source.
4. Run the workflow from the Actions tab if it does not start automatically.

## External services and internet

- Leaflet library: `unpkg.com`.
- Road map tiles: OpenStreetMap tile servers.
- Satellite tiles: Esri World Imagery.
- Address lookup: OpenStreetMap Nominatim.
- Road routing and route duration: public OSRM demo endpoint.

These are third-party services. The site sends entered location searches to Nominatim and route coordinates to OSRM. Map tile requests are sent to the tile providers. The supplied accident CSV itself is loaded from this website's own static files. No account, API key, or AI cloud model is used in Prototype 2.

## Important limitations

This is a rule-based decision-support prototype, not a trained ML model or generative AI. It has no live traffic or weather connection. The CSV only distinguishes Day/Night peak periods, so it cannot reliably model morning-versus-afternoon traffic differences. Bike mode is currently a driving-route approximation. Risk scores are estimates, not official safety ratings or guarantees.

See [MODEL_LOGIC.md](MODEL_LOGIC.md) for the formula and [TEST_REPORT.md](TEST_REPORT.md) for the validation performed.
