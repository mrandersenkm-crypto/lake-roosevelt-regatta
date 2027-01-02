# Lake Roosevelt Regatta

A 3D boat racing game on a life-size Lake Roosevelt, the reservoir behind Grand Coulee Dam in Washington State. It has five courses, ten drivers, six boats, split screen for one to four players on one computer, and races for up to six people on different devices.

Play it at https://mrandersenkm-crypto.github.io/lake-roosevelt-regatta/

## Controls

One player can use the arrow keys or WASD, with Space to boost. With more players:

| Player | Drive | Boost | Throw | Change target | Return to channel |
|---|---|---|---|---|---|
| 1 | WASD | Space | F | Q | R |
| 2 | Arrow keys | / | period | comma | \ |
| 3 | IJKL | U | O | Y | H |
| 4 | Number pad 8456 | 0 | + | 9 | 7 |

C changes the camera, M turns sound on or off, and P pauses. Game controllers work too: connect one, press any button on it, and check it on the Players tab. If its buttons do the wrong things, use Set buttons there. A phone or tablet has one player.

## Weather

Any race can be run in calm or stormy weather. In a storm, large seas run against the race and launch boats off their crests, with rain, whitecaps, and lightning in the distance. A jump of a second or longer scores 5 points. The waves are smaller close to shore. Devices set to reduce motion do not show lightning flashes.

## Scoring

Races and goofy races are won on points. A gate is worth 10 points, or 15 through the middle, and every five in a row earns 25 more. A missed gate scores nothing and ends the run, and so does being hit by an item. Finishing order adds 150, 120, 95, 70, 50 and 30. Time trials go by time alone.

## Racing from different devices

On the Players tab, choose Different devices. One person starts a room and shares the four-letter code or the link, and the others join. The host picks the race. Everyone else checks I'm ready, and the host can start once all of them have. Each new race needs a new check. Everyone needs the same version of the page, so reload if a device is refused.

Devices connect directly to each other using PeerJS and its free public server, which introduces them. If no direct connection opens within a few seconds, the race goes through a free public MQTT message relay instead. Only driver and boat choices, boat positions and items are sent, and the game stores none of it. The relays are public, so do not treat a room code as a password. Players' devices can see each other's internet addresses, as with any direct connection. School and office networks may block it: open [check.html](https://mrandersenkm-crypto.github.io/lake-roosevelt-regatta/check.html) on a network to find out.

## Running it on your own computer

There is nothing to build, but the page has to come from a web server. In this folder, run `python3 -m http.server` and open http://localhost:8000.

## Sources

Dock, boat launch, campground and ferry positions: OpenStreetMap contributors (ODbL).

Land shape and ground color: USGS. Tree cover: Meta and World Resources Institute canopy height map. 3D drawing: three.js. Connections between devices: PeerJS (MIT license).

## Missions

Missions are for one player and live in `missions.js`. In the first, the police stop you outside Jones Bay with five people and three life jackets on board. Stay out of sight for ten seconds to escape, or find two life jackets in the water and stop so the officer can count them.

The second, the ice run, is in `ice.js`. The ice in the cooler at Jones Bay is melting, so fetch six bags from the Keller Ferry store and bring them back before the food spoils. Knocks send bags overboard, where they float for a while. Rows of logs, loose tow tubes, houseboats and sturgeon get in the way in both directions. A lake pirate drops powder kegs ahead of you on the way out, and on the way back he comes alongside and hooks bags off the boat: turn sharply away to shake him off, or boost into the side of his boat. The numbers that set the balance are in `IC` at the top. 

The third, storm warning, is in `rescue.js`. Four people are stuck along the shore between Seven Bays and Fort Spokane while a storm builds, and each boat has a different number of seats. The people, where they are and how long they wait change every time. The numbers are in `RS` at the top, and `gale()` sets the sky, wind and waves for any strength of storm.

To add a mission, add an entry to `MISSIONS` with its own `set`, `step`, `draw`, `cam`, `hud` and `map`, and its part of the lake to `MISSION_C` in `game.js`.

## Music

Every track is an arrangement of Red Haired Boy, a traditional fiddle tune printed in O'Neill's Music of Ireland (1903, no. 1748) and in the public domain. The first bar and one bar of the second half are varied. The recordings were synthesized in code, so they contain no samples. They are in `music/`, and `music.js` decides what plays. The table `SONGS` at the top holds each file's volume and the times where it repeats and ends.

The title and menus have their own piece. Races, time trials and goofy races have surf rock, or bluegrass if player 1 is in the classic aluminum boat. Jailbreak and mission chases have 1970s funk. The opening plays over the countdown so the band comes in on Go, and a short ending plays at the finish. Cruise has a slower piece that plays once, then again after 75 seconds of quiet, with only the guitars after dark. Settings has a Music choice of On, Low or Off.

Browsers keep sound off until someone presses something, so the title page waits for a press before the camera moves.

## Boats

The runabout, hydroplane and jet sled are built in `hulls.js`. The classic aluminum boat, police boat and fishing trawler are in `fleet.js`. Speeds and handling are in the `BOATS` table in `boats.js`.

## Jailbreak

Police against runners near Jones Bay, three to five on each side, up to ten people on different devices. The rules and the computer boats are in `jail.js`; the numbers that set the balance are in `RD` at the top. The host decides who is caught and freed and sends the state of the round to everyone five times a second.

## Cruise and live conditions

Cruise uses the time and weather at the lake right now. The sun, moon phase and stars are calculated in `live.js`. Temperature, wind, cloud, rain, snow, fog and snow on the ground come from Open-Meteo.com (CC BY 4.0), checked every 15 minutes. If the weather can't be reached, the lake is calm. The menu can also set another time of day or fix the weather to calm or stormy. On connected devices everyone gets the host's time and weather.

## The whole lake

Cruise covers the lake from Grand Coulee Dam to Marcus as one map, including the arms. The files are in `lake/` and `lake.js` loads them. A light map of the valley (land every 30 m, color every 48 m) loads once. Squares 4.8 km on a side with land every 6 m, trees every 10 m and color every 5 m load around the boat and are dropped behind it. Races, missions and Jailbreak still use their own area files. Phones and tablets keep ground color at half the detail and release the lake from memory when Cruise ends.

## Wildlife

Bighorn sheep, mountain goats, black bears and bald eagles are in `wild.js`. Sightings are uncommon and change place every eleven minutes, and everyone in a room gets the same ones. `w_ODDS` near the top sets how often each kind appears. They are life-size up close and drawn up to about twice that far away, where they would otherwise be specks. In Cruise, bears are absent from December through March and eagles only fly in daylight.

## Color vision and outlines

Settings has three choices for players who see color differently, all in `see.js`. They are saved on each device and are never set by the host of a room.

Color vision is Standard, Red-green or Blue-yellow. The two other sets change the ten boat paints, the gate buoys, the safe rings and the map markers. Each paint keeps its name. The sets were chosen by simulating each kind of color blindness and keeping every pair of paints, and the water, well apart. The land and the water keep their real colors.

Outlines puts a white edge around boats, buoys, logs, crates, thrown things, life jackets, ramps and wildlife. Controller rumble shakes the controller when you are hit or when something is thrown at you.

Some cues are on for everyone. On the small map a nun buoy is a triangle, a can buoy is a square, a crate is a diamond, and another player on the same screen shows their number. The bar that fills while you are being caught is striped. Two beeps and a line of words come before a thrown item arrives.

The lettering is [Kurland](https://ggbot.net) by GGBotNet, used under the SIL Open Font License. The license is in `fonts/Kurland-License.txt`.
