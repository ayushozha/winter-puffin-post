# Puffin Post

Pilot a folded letter across three snowy valleys. Dodge striped balloons, catch star stamps and trim your flight against changing winds.

[Open Puffin Post](https://winterlabs.srv1165436.hstgr.cloud/puffin-post/) · [Watch the 24-second film](https://winterlabs.srv1165436.hstgr.cloud/puffin-post/watch.html) · [Read the project notes](projects/puffin-post/README.md)

[![Puffin Post film poster](projects/puffin-post/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/puffin-post/watch.html)

Built for [Week Week Jam #3 (Winter)](https://itch.io/jam/week-week-jam-3). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/puffin-post/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/puffin-post/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py puffin-post
```

To test the hosted app and film playback, run `python test/flows.py puffin-post --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/puffin-post/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/25951a9863180c0f389e3f25e3a7a95324c648fd/projects/puffin-post/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/25951a9863180c0f389e3f25e3a7a95324c648fd/motion/puffin-post) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/puffin-post.mp4). The film’s SHA-256 digest is `e52204453e5816fb4e0981673940eebc5b9aff35d5133c8797368ba568fe2444`.
