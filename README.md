# Afterburn

Drive up a vertical ramp, hang upside down on suction, then flip and fire the landing jets. Four trials test landing accuracy, roll control and fuel management. Free Play lets you explore the ramp at your own pace.

Open **public/index.html** in a browser with WebGL 2. The game works offline. Three.js, the vehicle, the track and the audio are all included in the file.

## First flight

Hold **W** through the climb. At the lip, keep holding to stay inverted. Drag to orbit the car and scroll to zoom. Release **W** to drop, then hold **Space** when the burn cue turns green. Aim for the turquoise pad.

| Action | Controls |
| --- | --- |
| Drive, brake or reverse | W / S |
| Steer or roll in manual trials | A / D |
| Toggle suction in Free Play | E |
| Hold suction in Free Play | Space while on the ramp |
| Crawl in Free Play | Shift + W / S |
| Fire landing jets | Space in flight |
| Restart / pause | R / Esc |

Arrow keys and touch controls are also supported. Personal bests are stored in the browser.

## Build

Edit the simulation and rendering in `source/main.js` and the interface in `source/template.html`. To rebuild the standalone file with Node.js and npm, run these commands from the repository root.

```sh
cd source
npm install
npm run build
```

Vercel serves the committed `public` directory. Commit the rebuilt HTML alongside source changes. The Three.js license is embedded in the HTML.
