# MargRakshak AI — Nashik Road Safety & Navigation

A GitHub Pages-ready, mobile-friendly road-risk route-planning prototype using the supplied `blackspots_80.csv` as its final accident dataset.

## Included
- Interactive Leaflet map (OpenStreetMap road layer + Esri satellite layer)
- Start/destination geocoding with OpenStreetMap Nominatim
- Driving/cycling/walking route alternatives from the public OSRM routing service
- 79 accident records plotted from `data/blackspots_80.csv`
- Explainable, dynamic risk scoring using risk level, distance from route, and the dataset's peak-time field
- Route priorities: balanced, safest, fastest
- Route cards, nearby hazard list, map layers, location picker, responsive layout

## Run locally
Because the app fetches the CSV, open it through a local HTTP server (not `file://`). For example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` from this folder.

## Deploy with GitHub Pages
1. Create a GitHub repository and upload all files/folders from this ZIP.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. Wait for the Pages deployment and open the published URL.

A workflow is included at `.github/workflows/pages.yml` for GitHub Pages deployment using Actions.

## Risk engine (important)
This first version does **not** train an ML model and does not claim to be generative AI. It uses an explainable rules-based decision engine so that adding a new row to the CSV immediately affects future route calculations without retraining. It checks accident points near each candidate route and applies a time-period adjustment using `Peak Time`.

The score is a prototype estimate, not a validated crash probability or official safety rating. The dataset contains 79 rows and 18 columns. The app uses the supplied coordinates and fields as-is.

## External services and data limitations
- OpenStreetMap tiles: map display.
- Nominatim: address search and reverse geocoding.
- OSRM public demo server: route geometry, distance and estimated duration.
- Esri World Imagery: satellite map layer.
- **Live traffic and live weather are not connected.** The CSV does not contain minute-by-minute traffic history or live weather. Departure-time selection adjusts the risk engine using the CSV's `Peak Time` field; it is not a live traffic forecast.
- Public endpoints have usage policies, rate limits and no uptime guarantee. For production, use a contracted routing/geocoding provider and host your own backend/services as required.

## Dataset columns
Road Name, Road Class, Latitude, Longitude, Total Crashes, Fatal, Injuries, Peak Time, Peak Day, Season, Collision Type, Pavement, Street Light, Visibility, Fog/Dust Hazard, Missing Signage, Crash Cause, Risk Level.

## Developer
Sahil Jadhav
