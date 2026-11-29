# meeting-math

Static single-page app. Vanilla HTML/CSS/JS, no build step, no dependencies.

## Structure
- index.html — entry point
- style.css — dark-mode-first with CSS custom properties
- calculator.js — meeting cost engine (attendees, timer, milestones)
- app.js — UI rendering and event handling

## Rules
- No npm, no bundler, no frameworks
- All state in calculator.js singleton
- Mobile-first, 16px gutter
