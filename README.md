# Meeting Math

Watch your meeting burn money in real time.

Add attendees and their hourly rates, hit start, and watch the dollars tick up. Color shifts from green to yellow to red as the cost climbs. Fun milestone comparisons ("you've burned more than a flight to Vegas") keep it visceral.

## Use it

Open `index.html` in a browser. No build step, no dependencies.

Pre-loaded with 6 example attendees so it demos immediately.

## How it works

A `requestAnimationFrame` loop derives the per-second burn rate from each attendee's hourly rate, computes elapsed cost at sub-frame precision, and projects the 30-minute total. As cost crosses thresholds, the display transitions through 13 milestone tiers — from "$5 = fancy coffee" to "$10,000 = decent used car" — with smooth CSS color shifts from green through yellow to red.

## Features

- Real-time cost counter at 60fps with sub-cent precision
- Quick-add role presets (Engineer, Designer, PM, VP, C-suite)
- Custom attendee entry with per-person cost breakdown
- Next-milestone countdown and 30-minute projection
- Copy summary to clipboard
- Dark-mode-first, mobile-friendly

## Live

[Try it here](https://noontech-ops.github.io/meeting-math/)

## License

MIT
