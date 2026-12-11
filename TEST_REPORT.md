# Prototype 2 — Build and data validation report

## Checks completed

- [x] Project structure retained from Prototype 1.
- [x] Supplied CSV copied unchanged into `data/blackspots_80.csv`.
- [x] CSV parsed successfully: 79 rows, 18 columns.
- [x] All 79 rows have usable latitude and longitude values.
- [x] Risk weights total exactly 100%.
- [x] Scoring logic was checked against all 79 rows; generated base scores were finite and remained within 0–100 (observed range approximately 27.3–82.8 using the current formula).
- [x] Inline JavaScript passed `node --check` syntax validation.
- [x] Responsive layout and the existing Leaflet map/navigation structure were retained.

## Not verified in this build environment

- Live browser interaction against Nominatim and OSRM services.
- Real-time traffic, weather, and accident feeds (not integrated).
- Accuracy of the score against independently verified crash outcomes or expert road-safety ratings.
- Phone/browser compatibility across every device.

## Testing required after GitHub Pages deployment

1. Confirm the 79-record count appears.
2. Confirm all map blackspot markers appear.
3. Calculate at least three Nashik routes and compare their risk factors.
4. Change departure time, travel day, and season; confirm the route explanation and score refresh.
5. Switch Safest / Fastest / Balanced priorities and confirm sorting.
6. Test on a mobile browser and verify map resizing and controls.
