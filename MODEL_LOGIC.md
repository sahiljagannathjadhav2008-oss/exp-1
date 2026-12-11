# MargRakshak AI — Prototype 2 Risk Engine

## What this version does

Prototype 2 replaces the earlier rough route-risk estimate with a deterministic, explainable scoring engine. It reads the supplied `data/blackspots_80.csv` at page load. The supplied file contains **79 records and 18 columns**. New rows that follow the same CSV schema are included on the next page load; there is no model-training step.

## Per-blackspot score (0–100)

Each record receives a base score from these weighted factors:

| Factor | Weight | How it is represented |
|---|---:|---|
| Dataset Risk Level | 22% | High 100, Medium 62, Low 28, unknown 45 |
| Crash volume | 13% | Log-normalized Total Crashes, scaled against the dataset 95th percentile |
| Fatality rate | 16% | Fatal / Total Crashes, scaled and capped |
| Injury rate | 5% | Injuries / Total Crashes, scaled and capped |
| Pavement | 10% | Potholes/bad surface higher than good/smooth |
| Visibility | 10% | Under 25 m highest; 25 m, 50 m, and 100 m+ progressively lower |
| Missing signage | 8% | Yes higher than No |
| Street lighting | 6% | Darkness/night higher than twilight and daylight |
| Fog/dust | 4% | Yes higher than No |
| Crash cause | 4% | High speed, dangerous overtaking, rash driving, drunken driving, or phone use receive a higher factor |
| Collision type | 2% | Pedestrian/bicycle collision types receive a higher factor |

Weights total 100%. These are initial engineering assumptions, not statistically learned coefficients and not official road-safety standards.

## Time, day, and season adjustment

The selected departure scenario adjusts each nearby spot's base score:

- The CSV only records `Peak Time` as **Day** or **Night**. Morning and afternoon are treated as Day; evening and night are treated as Night. The matching time band gets a 1.18 multiplier and a non-matching band gets 0.94.
- A matching `Peak Day` (Weekdays or Weekends) gets a 1.10 multiplier.
- A matching seasonal category gets a 1.12 multiplier. `Year-round` records get 1.03 in any selected season.
- Auto season maps June–September to Monsoon, November–February to Winter/Fog, and other months to Year-round. This is a simple Nashik planning assumption, not a live weather observation.

Adjusted spot scores are capped at 100.

## Route exposure

For each candidate route, the engine measures the shortest distance from each CSV coordinate to the route polyline. Records within 750 m are considered. A record's contribution fades linearly with distance and is combined with a saturation formula:

`Route Risk = 100 × (1 − product(1 − contribution_i))`

`contribution_i = adjusted_spot_risk / 100 × max(0, 1 − distance_m / 750) × 0.72`

Lower Route Risk is better. Safety Index is `100 − Route Risk`.

## Route priority

- **Safest:** sorts by lowest Route Risk.
- **Fastest:** sorts by OSRM's estimated duration.
- **Balanced:** combines 72% Route Risk and 28% route pace score. The pace score is a simple duration-per-kilometre proxy, not measured traffic congestion.

## Important data limitations

- The dataset contains historical records but no date-stamped event timeline, exact crash timestamps, traffic counts, live traffic feed, weather feed, or verified road-closure feed.
- Since `Peak Time` is only Day/Night, the system cannot honestly distinguish morning rush from afternoon traffic using this CSV alone.
- Seasonal multipliers are scenario assumptions. They do not confirm that it is raining, foggy, or that a road is currently unsafe.
- OSRM public routing supplies road geometry and an estimated duration. The current Bike option still uses driving geometry and is labelled as an approximation.
- The route result is a decision-support estimate, not a safety guarantee. Do not use it as an emergency dispatch or official road-closure system.

## Adding records

Append rows to `data/blackspots_80.csv` with the same 18 headers and valid latitude/longitude values. The browser loads the CSV on page start. Keep the original column names unchanged. Invalid or out-of-range coordinates are ignored by the map/risk engine.
