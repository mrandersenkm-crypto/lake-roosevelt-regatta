# Lake Roosevelt Regatta

A 3D boat racing game on a life-size Lake Roosevelt, the reservoir behind Grand Coulee Dam in Washington State. It has five courses, ten drivers, three boats, and split screen for one to four players on one computer.

Play it at https://mrandersenkm-crypto.github.io/lake-roosevelt-regatta/

## Controls

One player can use the arrow keys or WASD, with Space to boost. With more players:

| Player | Drive | Boost | Throw | Change target | Return to channel |
|---|---|---|---|---|---|
| 1 | WASD | Space | F | Q | R |
| 2 | Arrow keys | / | period | comma | \ |
| 3 | IJKL | U | O | Y | H |
| 4 | Number pad 8456 | 0 | + | 9 | 7 |

C changes the camera, M turns sound on or off, and P pauses. Game controllers work too: connect one, press any button on it, and check it on the Players tab. If its buttons do the wrong things, use Set buttons there. Phones and tablets are one player.

## Running it on your own computer

There is nothing to build, but the page has to come from a web server. In this folder, run `python3 -m http.server` and open http://localhost:8000.

## Sources

Land shape and ground color: USGS. Tree cover: Meta and World Resources Institute canopy height map. 3D drawing: three.js.
