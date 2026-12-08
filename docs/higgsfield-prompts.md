# Higgsfield prompt sheet

The team uses this sheet to make the cinematic clips in Higgsfield: the opening that hands off to
the live 3D stadium, and the short chapter that opens each of the 11 stations (features 33 and
34). Owner: stream 8 (chapters and card objects). The app already runs without any clip: until a
clip arrives, its chapter plays the station's own 3D object instead, so nothing waits on this
sheet.

Dec 7: the team makes the clips in Artlist AI instead of Higgsfield: Nano Banana Pro for stills
(with the graduate reference sheets as image references), Kling 3.0 for video and Tripo for the 3D
graduates. The prompts below are the starting point; the garment and march wording in the next
section wins wherever an older prompt differs. The Higgsfield plan section is kept for the record.
Every Artlist generation is approved by the team lead first, with its credit cost.

## How the clips show in the app

| Clip                | Where                                 | Shape            | Plays                                          |
| ------------------- | ------------------------------------- | ---------------- | ---------------------------------------------- |
| Opening             | Full screen, the first time you enter | 16:9, 6 s, muted | Once; then crossfades into the live 3D stadium |
| 11 station chapters | Band above each station card          | 16:9, 5 s, muted | Once per station; then a replay button         |

- Clips never autoplay when the phone asks for reduced motion or data saver: the poster shows with
  a play button instead.
- A tiny "AI-generated" label sits on every clip while it plays.
- On a portrait phone the opening shows as a 16:9 band with its words underneath, so the clip
  never needs a second, vertical version.
- Keep the subject in the middle 60% of the frame: wide screens crop a little from the top and
  bottom.
- Hold the last half second steady (no fast motion at the end), so the fade into the card is soft.

## The look lock (paste into every prompt)

Every clip must look like one film and like our own 3D world: a handmade miniature campus at
night. Paste this block at the start of each image prompt and each video prompt.

> Night-time tilt-shift miniature diorama of a Saudi university campus, handcrafted scale-model
> look with soft clay and painted-wood textures, shallow depth of field, creamy bokeh. Deep navy
> night sky (#0b1020), warm golden floodlight glow (#f5c542), emerald green light (#3fae6a)
> washing the distant campus buildings on the hill. Calm cinematic camera, light film grain.

Paste this block at the end of each video prompt (the model reads it as constraints):

> Locks: no text, no letters, no numbers, no logos, no watermark, no readable signs, no faces in
> close-up, people only as tiny figures seen from behind or far away, colors and lighting stay
> the same for the whole shot, one continuous shot with no cuts.

Real-world details to keep (from the organizers' Class 55 photo in the organizer pack, folder 2):
the stage is at the west end of the stadium with three large LED screens, violet and blue light
beams fan up from the stage, and the campus buildings on the hill behind it glow green.
The real KFUPM gown (from the team's photos, Dec 7): men wear one solid black bisht, open at the
front, over a white thobe with a white ghutra and black agal (some wear a suit), and no cap. The
college satin is part of the bisht itself, sewn over the top of each shoulder and down the outer
sleeve to the cuff, with gold trim; a gold crest sits on the wearer's right chest. Never describe
the bisht as sheer or the satin as a separate panel or stole. Women wear a black gown with a
separate scarf-like satin collar meeting in a V, a black hijab and a black cap with a gold tassel. The satin color follows the college's
flag color on the organizers' line-up chart: Engineering and Physics orange, Computing and
Mathematics gray-silver, Business blue, Design and Built Environment brown, Chemicals and
Materials amber, Petroleum dark red. No certificates are handed out on the night: station 10 is
the march, a single file on the magenta carpet that passes in front of the stage and ends at the
exit gate, with green Saudi flags along the way.

## The plan we can afford (Dec 7)

The team is on Higgsfield's Starter plan (checked on higgsfield.ai/pricing on Dec 7: $19 a
month, 270 credits). Starter includes only two video models, Seedance 2.0 Fast and Seedance 2.0
Mini, both up to 720p, so every clip here is 720p Seedance 2.0 Fast. Stills cost nothing:
Starter gives 300 free Soul generations on the website, and Seedream 5.0 Lite is unlimited.

| What                              | Model                                    | Credits (shown on the Generate button) |
| --------------------------------- | ---------------------------------------- | -------------------------------------- |
| Start frame (still), 16:9         | Soul Cinema, or Seedream 5.0 Lite        | 0 on the website                       |
| Clip, 5 to 6 s, 720p, 16:9        | Seedance 2.0 Fast, image to video        | about 12 to 18                         |
| Six priority clips with 3 retries | Opening + 5 chapters (paste-ready below) | about 110 to 160 of the 270            |

Credits left after the six go to the other six chapters, in the table's order. Through the
Higgsfield connector in Claude, every generation costs credits, stills included, so make the
stills on the website.

## Workflow for one clip

1. **Still.** On the website, Soul Cinema (or Seedream 5.0 Lite), 16:9: paste the clip's still
   prompt and make 4. Keep the one with no letters, no signs and no faces, and the subject in
   the middle.
2. **Video.** Seedance 2.0 Fast, image to video: the still as the start frame, 720p, 16:9, the
   clip's length, sound off. Paste the clip's video prompt. If a clip warps, shows letters or
   cuts, generate once more with the same prompt before changing words.
3. **Shrink and poster.** Run the two commands below. Each clip should end under about 600 KB.
4. **Wire it.** Copy both files into `public/media/chapters/` and set `video`, `poster` and
   `durationSeconds` for that chapter in `data/chapters.json`. That is the only change needed.

```bash
# 720p, 24 fps, no sound, starts playing before it finishes downloading.
ffmpeg -i raw.mp4 -vf "scale=1280:-2,fps=24" -an -c:v libx264 -profile:v high \
  -pix_fmt yuv420p -crf 30 -preset slow -movflags +faststart public/media/chapters/gate.mp4
# Poster = the first frame, so nothing jumps when the clip starts.
ffmpeg -i public/media/chapters/gate.mp4 -frames:v 1 -c:v libwebp -quality 70 \
  public/media/chapters/gate.webp
```

If a clip is over 600 KB, run the first command again with `-crf 32` or `-crf 34`.

## The opening (H1): made backwards, played forwards

The opening must end exactly on the live 3D stadium, so the app can fade the clip away and
leave the real scene underneath. Video models hold a start frame far more exactly than an end
frame, so the clip is made backwards and reversed:

1. The start frame is `public/media/chapters/opening-end-frame.jpg` (1920x1080), our live 3D
   stadium from the `overview` shot in `data/camera-shots.json`, captured on the full tier at
   ceremony start + 45 min. Capture it again if the stadium model or that shot changes.
2. Seedance 2.0 Fast pulls the camera back and up from the stadium into the night (prompt
   below), 6 s, no still needed.
3. Reversing it turns that into a descent from the sky that lands exactly on our stadium:

```bash
ffmpeg -i raw-opening.mp4 -vf "reverse,scale=1280:-2,fps=24" -an -c:v libx264 -profile:v high \
  -pix_fmt yuv420p -crf 30 -preset slow -movflags +faststart public/media/chapters/opening.mp4
```

The poster of the opening is its first frame after reversing (the sky), made with the poster
command above.

## The 11 station chapters (H2)

Each is 5 s, Seedance 2.0 Fast, 16:9, 720p, sound off. File names use the station id:
`public/media/chapters/<station id>.mp4` and `.webp`.

| #   | Station id          | Still prompt (after the look lock)                                                                                                                                             | Motion prompt (after the look lock, before the locks)                                                                                                                |
| --- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `graduation-status` | A long paper scroll unrolled on a stone plinth, covered in rows of tiny unreadable lines; behind it, campus buildings on the hill glow green.                                  | Slow push-in toward the scroll; one line on the list lights up gold and the glow spreads to the buildings behind it.                                                 |
| 2   | `gown-schedule`     | A small desk calendar on a dark wooden table, a warm desk lamp beside it, a dark graduation gown on a wooden hanger behind it.                                                 | The calendar pages flip quickly as if in a breeze; the camera racks focus to the gown behind it as a soft gold light sweeps across.                                  |
| 3   | `gown-pickup`       | The glass double doors of a modern campus building at night, warm light behind them; inside, black bishts and gowns with satin shoulders in six college colors hang on a rack. | The doors swing open slowly and warm light floods the path; the camera glides through the doorway toward one gown, which lifts and unfolds gently as if in a breeze. |
| 4   | `invitations`       | A cream envelope with a gold wax seal on a dark table, a few small sparkles in the air.                                                                                        | The flap opens; an invitation card rises out and tilts toward the camera; a small square pattern on the card glows gold; sparkles drift up.                          |
| 5   | `rehearsal`         | An empty stadium at dusk: red running track, green field, neat blocks of white chairs, a stage at the far end, tall floodlight masts still dark.                               | Slow crane up over the empty seats; the floodlights warm up bank by bank from dim orange to bright gold-white while the sky turns from dusk to night.                |
| 6   | `parking`           | A campus entrance road at night lined with palm trees, small toy cars with warm headlights, parking lots with glowing lane lines ahead.                                        | The camera follows one small car at low height past blank signposts, turns with it into a calm parking lot and stops as it parks between lines of cars.              |
| 7   | `buses`             | Six small shuttle buses lined up at a night bus stop, each with a colored stripe: brown, blue, green, orange, pink, purple. Headlights on.                                     | The buses pull in one by one, headlights flare softly; the camera dollies along the line and stops on the nearest bus as its colored stripe glows.                   |
| 8   | `gate`              | A lamp-lined walkway at night leading to a stadium gate; the stadium glows ahead; tiny figures in dark gowns walk away from the camera toward it.                              | Slow walking-pace dolly forward behind the figures; the lamps along the path light up one by one ahead of them; the light in the gate grows warmer.                  |
| 9   | `seating`           | High view of the stadium field at night filled with neat blocks of white chairs in six soft color zones; the stage with three large screens at the west end.                   | Drone sweep from high above, diving gently over the field toward the chair blocks; ends low over one block that glows gold.                                          |
| 10  | `procession`        | A single file of tiny graduates walking on the magenta carpet in front of the stands under floodlights, green Saudi flags along the way.                                       | Tracking shot alongside the line at a calm walking pace until its head passes through the lit exit gate.                                                             |
| 11  | `after`             | Fireworks over the stadium at night; tiny figures of families gathering in a plaza with lanterns; a line of shuttle buses waiting at the side.                                 | Fireworks bloom in gold and green; the camera pulls back slowly to reveal the plaza and the bus line; confetti drifts down.                                          |

Make them in this order, so the demo's ceremony-night stations are ready first: 10, 9, 8, 11,
then 3, then the rest. The first five of these have paste-ready prompts in the next section.

## Paste-ready prompts for the six priority clips

Each block is complete: the look lock and the locks are already inside. Make them in this order,
so the demo's ceremony night is ready first. Settings for every video: Seedance 2.0 Fast, image
to video, 720p, 16:9, sound off.

### 1. Opening (`opening`, 6 s), made backwards

Start frame: `opening-end-frame.jpg` (no still to make). Video prompt:

```text
The camera holds still on the glowing miniature stadium for the first second, then slowly pulls back and rises into the deep navy night sky in one smooth, steady drone move. As the stadium shrinks to a small glowing oval, a tiny night-time campus appears around it in the dark: palm-lined roads with warm car headlights, and low buildings washed in emerald-green light on a hill. The floodlights stay bright and the violet and blue beams above the stage keep sweeping slowly. Keep the miniature diorama look and colors of the image. One continuous shot, no cuts, no text, no logos, no people close up.
```

### 2. The march (`procession`, 5 s)

Still:

```text
Night-time tilt-shift miniature diorama, seen from above and behind: a single file of tiny male graduates walks on a magenta carpet in front of the stands of a floodlit stadium, passing in front of the stage, with green Saudi flags along the way. Each wears one solid black bisht over a white thobe and white ghutra, no cap, with the college satin color sewn over the shoulders and down the outer sleeves with gold trim. The line heads toward a glowing exit gate at the stadium corner. Handcrafted scale-model look, soft clay and painted-wood textures, shallow depth of field, creamy bokeh. Deep navy night sky, warm golden floodlight glow. 16:9, light film grain. No text, no logos, no faces.
```

Video:

```text
The camera tracks slowly alongside the walking line at the height of the graduates' shoulders, at a calm real walking pace, until the head of the line passes through the glowing exit gate. The flags sway gently and the floodlights stay steady. The camera holds still for the last second. Keep the miniature diorama look and colors of the image. One continuous shot, no cuts, no text, no faces.
```

### 3. Finding your seat (`seating`, 5 s)

Still:

```text
Night-time tilt-shift miniature diorama, high aerial view of a small stadium: a green field filled with neat rectangular blocks of tiny chairs in six soft colors, a red running track around it, a stage with three large glowing screens at the far end, floodlights on tall masts, and stands full of tiny lights. Handcrafted scale-model look, soft clay and painted-wood textures, shallow depth of field, creamy bokeh. Deep navy night sky, warm golden floodlight glow, violet and blue light beams fanning up from the stage. Field centered in a 16:9 frame, light film grain. No text, no logos, no numbers on the screens.
```

Video:

```text
A slow drone dive from high above the stadium down over the field toward the blocks of chairs. As the camera descends, one single chair in the middle of a block begins to glow warm gold. The camera ends low and close, gently circling the glowing chair, and holds still for the last second. The floodlights stay steady and the violet and blue stage beams sway slowly. Keep the miniature diorama look and colors of the image. One continuous shot, no cuts, no text, no logos.
```

### 4. Arrival at the gate (`gate`, 5 s)

Still:

```text
Night-time tilt-shift miniature diorama of a wide walkway lined with small lamp posts leading to the open gate of a glowing stadium. Bright floodlights over the stands, warm light inside the gate. A small group of tiny figures in dark graduation gowns walks toward the gate, seen from behind. Handcrafted scale-model look, soft clay and painted-wood textures, shallow depth of field, creamy bokeh. Deep navy night sky, emerald-green light on distant campus buildings. Gate centered in a 16:9 frame, light film grain. No text, no signs, no numbers, no logos, no faces.
```

Video:

```text
The tiny figures in dark gowns walk calmly toward the stadium gate. The camera follows low behind them at walking pace. The lamp posts along the path light up one by one ahead of the group, and the light inside the gate grows warmer and brighter. The camera slows down and holds still for the last second as the figures reach the gate. Keep the miniature diorama look and colors of the image. One continuous shot, no cuts, no text, no faces.
```

### 5. The exit (`after`, 5 s)

Still:

```text
Night-time tilt-shift miniature diorama outside a glowing stadium after a graduation: gold and green fireworks above the stadium, a wide plaza with warm lanterns where tiny figures of families gather, and a row of small shuttle buses with headlights on waiting along a palm-lined road. Handcrafted scale-model look, soft clay and painted-wood textures, shallow depth of field, creamy bokeh. Deep navy night sky, emerald-green light on campus buildings on the hill. Stadium and plaza centered in a 16:9 frame, light film grain. No text, no signs, no numbers, no logos, no faces.
```

Video:

```text
Gold and green fireworks bloom softly above the stadium. Tiny families walk across the lantern-lit plaza toward the waiting shuttle buses, whose headlights glow. The camera pulls back slowly and rises a little to reveal the whole plaza and the road leading away, then holds still for the last second. Keep the miniature diorama look and colors of the image. One continuous shot, no cuts, no text, no faces.
```

### 6. Gown pickup (`gown-pickup`, 5 s)

Still:

```text
Night-time tilt-shift miniature diorama of a small modern university building with tall glass double doors, warm golden light glowing inside, and a rack of black graduation bishts with satin sewn over the shoulders and down the sleeves, and black gowns with satin V collars, in six college colors visible through the glass. A short paved path with tiny lamp posts and a few small palm trees leads to the doors. Handcrafted scale-model look, soft clay and painted-wood textures, shallow depth of field, creamy bokeh. Deep navy night sky, emerald-green light on distant buildings behind. Doors centered in a 16:9 frame, light film grain. No text, no signs, no logos, no people.
```

Video:

```text
The glass double doors slowly swing open and warm golden light spills out across the path. The camera glides forward at walking pace through the doorway toward the rack of gowns. One dark gown lifts gently off its hanger and unfolds as if caught in a soft breeze, its satin shoulders catching the gold light. The camera eases to a stop and holds still for the last second. Keep the miniature diorama look and colors of the image. One continuous shot, no cuts, no text, no logos, no people.
```

## Clips for other streams (optional)

| #   | Clip                                         | Owner who places it    | File                                      | Prompt idea                                                                                                        |
| --- | -------------------------------------------- | ---------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| H3  | Screen loop, 6 s, seamless                   | Stream 5 (stadium)     | `public/media/screens/class-57-loop.mp4`  | Abstract slow waves of green and gold light on navy, soft particles, no text (the app writes names on the screens) |
| H4  | Procession teaser, 10 to 15 s                | Stream 6 and the pitch | `public/media/procession/teaser.mp4`      | 3 shots: bishts from behind on the magenta carpet; green Saudi flags; the stage under the light beams              |
| H5  | Story background, 9:16, 5 s, one per college | Stream 4 (sharing)     | `public/media/stories/<college code>.mp4` | Gold confetti and soft light rays in the college's color from `data/colleges.json`; empty middle for the name      |

## Budget and rules

- Starter has 270 credits a month; the six priority clips with retries use about half. Check
  the balance before making the other chapters.
- No identifiable faces; only official logos the organizers give us, and none inside the clips.
- Generate tonight and early Monday, so the clips are in before the Tuesday freeze.
