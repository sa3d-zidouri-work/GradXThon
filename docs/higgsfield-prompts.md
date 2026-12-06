# Higgsfield prompt sheet

The team uses this sheet to make the cinematic clips in Higgsfield: the opening that hands off to
the live 3D stadium, and the short chapter that opens each of the 11 stations (features 33 and
34). Owner: stream 8 (chapters and card objects). The app already runs without any clip: until a
clip arrives, its chapter plays the station's own 3D object instead, so nothing waits on this
sheet.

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

Paste this block at the end of each video prompt (Kling reads it as constraints):

> Locks: no text, no letters, no numbers, no logos, no watermark, no readable signs, no faces in
> close-up, people only as tiny figures seen from behind or far away, colors and lighting stay
> the same for the whole shot, one continuous shot with no cuts.

Real-world details to keep (from the organizers' Class 55 photo in the organizer pack, folder 2):
the stage is at the west end of the stadium with three large LED screens, violet and blue light
beams fan up from the stage, and the campus buildings on the hill behind it glow green.
Graduates wear dark gowns; once the team has a photo of the real Class 57 gown, replace "dark
graduation gown" in the prompts with its exact look.

## Workflow for one clip

1. **Still.** In Higgsfield, make the start frame with Soul Cinema or Nano Banana Pro, 16:9:
   look lock + the clip's still prompt. Make 2 to 4, keep the best.
2. **End frame (only where the table says so).** Make it the same way, or use the frame named.
3. **Video.** Kling 3.0, image to video: start frame (and end frame), 16:9, 720p, the clip's
   length, native audio off. Prompt: look lock + motion prompt + locks. Draft in Kling 3.0 Turbo,
   then make the keeper in Kling 3.0.
4. **Shrink and poster.** Run the two commands below. Each clip should end under about 600 KB.
5. **Wire it.** Copy both files into `public/media/chapters/` and set `video`, `poster` and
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

## The opening (H1): from the real night to the live 3D

| Setting     | Value                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Files       | `public/media/chapters/opening.mp4`, `opening.webp`                                                                                                                                                                                                                                                                                                                                            |
| Length      | 6 s, Kling 3.0, start and end frame                                                                                                                                                                                                                                                                                                                                                            |
| Start frame | Soul Cinema or Nano Banana Pro with the Class 55 night photo as the reference image: "this stadium at night, restyled as the miniature diorama, seen from high above the campus to the east"                                                                                                                                                                                                   |
| End frame   | `public/media/chapters/opening-end-frame.jpg` (1920x1080): a capture of our live 3D stadium from the `overview` shot in `data/camera-shots.json` (captured from the app on the full 3D tier, with the time machine set to ceremony night about 45 minutes after the start, so the sky, stands, stage beams and screens are lit; capture again whenever the stadium model or that shot changes) |
| Motion      | Slow drone push-in and descent from high above the campus toward the glowing stadium; floodlights brighten; the violet beams over the stage settle; the camera eases to a stop exactly on the end frame.                                                                                                                                                                                       |

The app plays this clip over the live 3D scene, framed the same way. When the clip ends it fades
out and the real stadium is underneath, ready to drag and turn. The end frame above was
captured from the final stadium model (stream 5), so this clip can be made now. If the stadium
or the `overview` shot changes, capture the frame again before making the clip.

## The 11 station chapters (H2)

Each is 5 s, Kling 3.0, 16:9, 720p, audio off. File names use the station id:
`public/media/chapters/<station id>.mp4` and `.webp`.

| #   | Station id          | Still prompt (after the look lock)                                                                                                                                           | Motion prompt (after the look lock, before the locks)                                                                                                                |
| --- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `graduation-status` | A long paper scroll unrolled on a stone plinth, covered in rows of tiny unreadable lines; behind it on the hill, a tall concrete water tower with a wide saucer-shaped top.  | Slow push-in toward the scroll; one line on the list lights up gold and the glow spreads; behind it the water tower lights up from the bottom to the top.            |
| 2   | `gown-schedule`     | A small desk calendar on a dark wooden table, a warm desk lamp beside it. **End frame:** a dark graduation gown on a wooden hanger in the same spot and light.               | The calendar pages flip quickly as if in a breeze; the last page lifts, folds and becomes the gown on its hanger; a soft gold light sweeps across.                   |
| 3   | `gown-pickup`       | The glass double doors of a modern campus building at night, warm light behind them; inside, dark gowns with colored hoods hang on a rack.                                   | The doors swing open slowly and warm light floods the path; the camera glides through the doorway toward one gown, which lifts and unfolds gently as if in a breeze. |
| 4   | `invitations`       | A cream envelope with a gold wax seal on a dark table, a few small sparkles in the air.                                                                                      | The flap opens; an invitation card rises out and tilts toward the camera; a small square pattern on the card glows gold; sparkles drift up.                          |
| 5   | `rehearsal`         | An empty stadium at dusk: red running track, green field, neat blocks of white chairs, a stage at the far end, tall floodlight masts still dark.                             | Slow crane up over the empty seats; the floodlights warm up bank by bank from dim orange to bright gold-white while the sky turns from dusk to night.                |
| 6   | `parking`           | A campus entrance road at night lined with palm trees, small toy cars with warm headlights, parking lots with glowing lane lines ahead.                                      | The camera follows one small car at low height past blank signposts, turns with it into a calm parking lot and stops as it parks between lines of cars.              |
| 7   | `buses`             | Six small shuttle buses lined up at a night bus stop, each with a colored stripe: brown, blue, green, orange, pink, purple. Headlights on.                                   | The buses pull in one by one, headlights flare softly; the camera dollies along the line and stops on the nearest bus as its colored stripe glows.                   |
| 8   | `gate`              | A lamp-lined walkway at night leading to a stadium gate; the stadium glows ahead; tiny figures in dark gowns walk away from the camera toward it.                            | Slow walking-pace dolly forward behind the figures; the lamps along the path light up one by one ahead of them; the light in the gate grows warmer.                  |
| 9   | `seating`           | High view of the stadium field at night filled with neat blocks of white chairs in six soft color zones; the stage with three large screens at the west end.                 | Drone sweep from high above, diving gently over the field toward the chair blocks; ends low over one block that glows gold.                                          |
| 10  | `certificate`       | A line of tiny figures in dark gowns walking along the red running track under floodlights; two flag bearers at the front with small colored flags; the stage glowing ahead. | Tracking shot alongside the procession, then the camera rises to reveal the stage; violet and blue light beams fan out; confetti starts to fall.                     |
| 11  | `after`             | Fireworks over the stadium at night; tiny figures of families gathering in a plaza with lanterns; a line of shuttle buses waiting at the side.                               | Fireworks bloom in gold and green; the camera pulls back slowly to reveal the plaza and the bus line; confetti drifts down.                                          |

Make them in this order, so the demo's ceremony-night stations are ready first: 10, 9, 8, 11,
then 1 to 7.

## Clips for other streams (optional)

| #   | Clip                                         | Owner who places it    | File                                      | Prompt idea                                                                                                        |
| --- | -------------------------------------------- | ---------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| H3  | Screen loop, 6 s, seamless                   | Stream 5 (stadium)     | `public/media/screens/class-57-loop.mp4`  | Abstract slow waves of green and gold light on navy, soft particles, no text (the app writes names on the screens) |
| H4  | Procession teaser, 10 to 15 s                | Stream 6 and the pitch | `public/media/procession/teaser.mp4`      | Kling multi-shot, 3 shots: gowns from behind on the red track; flag bearers; the stage under the light beams       |
| H5  | Story background, 9:16, 5 s, one per college | Stream 4 (sharing)     | `public/media/stories/<college code>.mp4` | Gold confetti and soft light rays in the college's color from `data/colleges.json`; empty middle for the name      |

## Budget and rules

- About 12 clips for this stream: 2 to 4 stills and 1 to 2 videos each, so 40 to 60 generations
  with retries. Check the team's credit balance before the big batch.
- No identifiable faces; only official logos the organizers give us, and none inside the clips.
- Generate tonight and early Monday, so the clips are in before the Tuesday freeze.
