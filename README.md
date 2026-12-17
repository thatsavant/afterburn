<!-- markdownlint-disable MD041 -->
<!-- markdownlint-disable MD033 -->
<div align="center">

<a href="https://afterburn-gold.vercel.app/"><img src="docs/images/banner.png" alt="Afterburn — a roadster suspended upside down at 36 meters. Hold W to climb, release W to drop, then hold Space on green." width="850" /></a>

**Drive up a vertical ramp, hang upside down at 36 meters and fire the jets to land on a floodlit runway.**

Afterburn is a Three.js stunt game with four precision trials, player-controlled suction in Free Play and a trackside replay of each scored run. The entire game fits in one offline HTML file.

[![Three.js](https://img.shields.io/badge/Three.js-r180-000000?style=flat-square&logo=threedotjs&logoColor=00fbff)](https://threejs.org/)[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-000000?style=flat-square&logo=javascript&logoColor=00fbff)](source/main.js)[![WebGL](https://img.shields.io/badge/WebGL-2-000000?style=flat-square&logo=webgl&logoColor=00fbff)](#under-the-hood)[![Audio](https://img.shields.io/badge/Audio-Web_Audio-000000?style=flat-square&logo=html5&logoColor=00fbff)](#under-the-hood)[![Vercel](https://img.shields.io/badge/Vercel-Live-00fbff?style=flat-square&logo=vercel&logoColor=00fbff)](https://afterburn-gold.vercel.app/)

**[Play Afterburn ↗](https://afterburn-gold.vercel.app/)**　·　[Controls](#controls)　·　[Trials](#trials)　·　[Build locally](#build-locally)

</div>

> **First flight challenge** — Can you beat **9,073 points**?
> Land close to the center with the wheels level and fuel left in the tank.

---

## Get Started

[Play in your browser](https://afterburn-gold.vercel.app/) or download [`public/index.html`](public/index.html) with GitHub’s **Download raw file** button and open it offline. Use a browser with WebGL 2 enabled.

1. **Climb.** Choose **First flight** and select **Start run**. Hold <kbd>W</kbd> all the way up the ramp. Suction engages automatically in trials.
2. **Hang.** Keep holding <kbd>W</kbd> when **Suction locked** appears. Drag to orbit the car and scroll to zoom.
3. **Land.** Release <kbd>W</kbd> to drop. The first trial rolls the car upright for you. When **Burn now** turns green, hold <kbd>Space</kbd> through touchdown.

<p align="center">
  <a href="docs/images/approach.jpg"><img src="docs/images/approach.jpg" width="32%" alt="The white roadster passing the landing pad on approach" /></a>
  <a href="docs/images/ramp.jpg"><img src="docs/images/ramp.jpg" width="32%" alt="The car climbing the red-lit vertical ramp above the runway" /></a>
  <a href="docs/images/landing.jpg"><img src="docs/images/landing.jpg" width="32%" alt="Four landing jets firing over the turquoise pad" /></a>
</p>

### Free Play

Press <kbd>E</kbd> before the climb to arm suction. Hold <kbd>Shift</kbd> and <kbd>W</kbd> to crawl up the wall. Let go of the drive keys to stop, even upside down. Reverse with <kbd>S</kbd> or inch forward to the lip. Press <kbd>E</kbd> again to drop, then use <kbd>Space</kbd> for the landing jets.

### Controls

| Action | Keyboard |
| --- | --- |
| Drive / brake or reverse | <kbd>W</kbd> / <kbd>S</kbd> |
| Steer on approach | <kbd>A</kbd> / <kbd>D</kbd> |
| Roll upright in trials 2–4 | Hold <kbd>A</kbd> to level, <kbd>D</kbd> to counter |
| Grip in Free Play | Toggle <kbd>E</kbd> or hold <kbd>Space</kbd> on the ramp |
| Crawl in Free Play | <kbd>Shift</kbd> + <kbd>W</kbd> or <kbd>S</kbd> |
| Fire jets in flight | Hold <kbd>Space</kbd> |
| Restart / pause | <kbd>R</kbd> / <kbd>Esc</kbd> |

Arrow keys also work. Touch devices show on-screen driving, grip and burn controls.

---

## Trials

| Trial | Approach | Max impact speed | Max roll error |
| --- | --- | ---: | ---: |
| **01　First flight** | Stay centered and time the burn. | 7 m/s | 17° |
| **02　Offset** | Line up to the right and roll manually. | 5.5 m/s | 13° |
| **03　Crosswind** | Start right to offset the leftward drift. | 4.8 m/s | 10° |
| **04　Dead center** | Aim left and land within 3.3 m of the target along the runway. | 4 m/s | 7° |

The flight report shows impact speed, roll error and distance from the target along both axes. **Replay** shows the run from trackside cameras. In **Studio**, choose from six views, orbit the car and open the doors.

---

## Under the Hood

- **Driving and suction.** A 120 Hz physics loop tracks speed along an 18 m radius ramp. Free Play accounts for gravity, grip and braking through the transition onto the ceiling.
- **Rendering.** Three.js draws the roadster, runway, city lights and reflections. The game generates its geometry and textures locally.
- **Audio.** Web Audio layers the electric drive, tires, suction pump and jets. The mix responds to speed, grip and thrust.

## Build Locally

To edit and rebuild the game, use Node.js and npm with an account that can access this repository.

```bash
git clone https://github.com/thatsavant/afterburn.git
cd afterburn/source
npm install
npm run build
```

Open the rebuilt [`public/index.html`](public/index.html) in your browser. The build bundles Three.js and the game into the HTML and includes the Three.js MIT license.

### Repository

| Path | Purpose |
| --- | --- |
| [`source/main.js`](source/main.js) | Vehicle model, physics, controls, sound and replay |
| [`source/template.html`](source/template.html) | Menus, instruments, touch controls and responsive layout |
| [`source/build.cjs`](source/build.cjs) | Standalone HTML build using esbuild |
| [`public/index.html`](public/index.html) | Playable release served by Vercel |
| [`docs/images/`](docs/images/) | README banner and gameplay captures |

### Deploying on Vercel

The [production site](https://afterburn-gold.vercel.app/) tracks `main`. [`vercel.json`](vercel.json) selects `public/` as the static output directory. Commit the rebuilt HTML alongside source changes.

### Release Checks

- Open the HTML offline and finish **First flight**.
- Hold at the lip for at least three seconds. Confirm the replay includes the drop and landing.
- In Free Play, crawl, stop and reverse on the ceiling before releasing suction.
- Check the touch controls and open the doors in Studio.

### Current Limits

Personal bests stay in the browser. Offline and hosted copies can have separate scores. Replays last until the next run. Free Play is unscored.
