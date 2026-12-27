# Puffin Post

[Play in a browser](https://winterlabs.srv1165436.hstgr.cloud/puffin-post/) · [Watch the first delivery](https://winterlabs.srv1165436.hstgr.cloud/puffin-post/watch.html) · [Week Week Jam #3](https://itch.io/jam/week-week-jam-3)

When snow closes the mountain roads, a puffin in a bright red scarf takes the letters up by air. Fly a folded paper plane through three alpine valleys. Every flight has its own route, postage requirement and winds.

## Flight school

Tap or drag on the sky to hold an altitude. With a keyboard, hold **↑** or **↓** to steer. **W** and **S** work too. Release the keys to drift with the wind. The arrow in the flight strip shows the current wind direction. Press **P** or **Escape** to pause and resume, or use the pause button. Leaving the tab pauses a delivery.

The fare is half the star stamps on a route. Keep collecting after the fare is paid for a perfect run of 24. A brush with a striped balloon costs a heart. Three bumps or too little postage mean a second trip on this route. Previous deliveries remain safe.

| Route | Duration | Stamps needed | Available | Air |
|---|---:|---:|---:|---|
| Pine Bay | 14 s | 3 | 6 | Calm |
| Kite Ridge | 16 s | 4 | 8 | Slow gusts |
| Aurora Pass | 18 s | 5 | 10 | Strong, frequent changes |

The speaker toggles the synthetic paper and impact sounds. The reduced motion setting removes drifting snow and decorative rocking. Only the course and steering continue. No account, network service or personal data required. Progress lasts for the current page.

## How it works

`flight.js` stores the three courses as timed crossings. The model uses a damped response to the requested altitude or keyboard velocity, integrates wind in substeps up to 10 milliseconds and checks elliptical hit regions. Each contact can score just once. `valley.js` maps those crossings into a responsive Canvas scene with independent paper cutouts, drifting snow and a dotted trail through recent positions. `post.js` connects input, pause state, accessible progress and Web Audio. All files required to play are local.

Use Node.js 22 or later to run `node --test flight.test.mjs` in this directory. Run `python -m http.server 8090 --bind 127.0.0.1` and visit [the first valley](http://127.0.0.1:8090). No build step is required. In the Winter Labs collection the equivalent browser checks are `npm run build` followed by `python test/flows.py puffin-post` with Python Playwright and Chromium installed.

The tests complete all three routes, test out-of-bounds steering and skipped frames, and verify repeat contacts, wind, balloon loss and postage failures. The browser tests check the controls, pause, retry, every stamp and replay with both mouse and touch.

## Credits and AI disclosure

A new HTML5 game created December 27, 2026 for Week Week Jam #3 and its Winter theme. At Ayush Ojha’s request, OpenAI Codex designed and implemented the game, routes, effects, controls, tests, copy and film. OpenAI ImageGen created the visual concept, mountain background, courier, title, stamp, balloon and mailbox illustrations. Outfit comes from Fontsource under the bundled SIL Open Font License.

The trailer uses [Motion Studio](https://github.com/sarupurisailalith/motion-studio) and the Winter Labs camera. The Pine Bay run uses the same simulation as the game, with scripted input. An animated envelope close-up follows as a cinematic cutaway. There is no recorded soundtrack or music. The game synthesizes its own sound effects. The film uses original effects from Motion Studio.
