// Cuts the four Artlist sheets of the sample album into its photos: the cast sheet into three
// reference portraits, and each 2x2 grid into four event photos, splitting on the white gaps
// between the pictures. Writes JPEGs to public/photos/sample. Usage:
//   node scripts/photos/cut-sample-album.mjs <cast-sheet> <grid-1> <grid-2> <grid-3>
// The people in these sheets are fictional (AI generated). Feature: find all your photos.
// Owner: stream 11 (find my photos).
import sharp from "sharp";

const OUTPUT = "public/photos/sample";
const LONGEST_SIDE = 1280;

/** File names in sheet order: left to right, top row first (as the prompts placed them). */
const SHEETS = [
  { columns: 3, rows: 1, names: ["cast-rahaf", "cast-abdullah", "cast-turki"] },
  { columns: 2, rows: 2, names: ["gate-family", "stands-selfie", "march-line", "friends-field"] },
  { columns: 2, rows: 2, names: ["caps-toss", "track-wave", "family-concourse", "flowers-family"] },
  { columns: 2, rows: 2, names: ["group-row", "families-cheering", "walk-to-bus", "exit-gate"] },
];

/** Brightness of every column (or row) of a grey image, with how much it varies along it. */
function lineStats(pixels, width, height, alongColumns) {
  const count = alongColumns ? width : height;
  const length = alongColumns ? height : width;
  return Array.from({ length: count }, (_, line) => {
    let sum = 0;
    let squares = 0;
    for (let i = 0; i < length; i += 1) {
      const value = alongColumns ? pixels[i * width + line] : pixels[line * width + i];
      sum += value;
      squares += value * value;
    }
    const mean = sum / length;
    return { mean, spread: Math.sqrt(squares / length - mean * mean) };
  });
}

/** The cut points: for each expected gap, the centre of the white run nearest to it. */
function findCuts(stats, parts) {
  const isGap = ({ mean, spread }) => mean > 225 && spread < 20;
  return Array.from({ length: parts - 1 }, (_, k) => {
    const expected = Math.round(((k + 1) * stats.length) / parts);
    const window = Math.round(stats.length * 0.08);
    let start = -1;
    let end = -1;
    for (let line = expected - window; line <= expected + window; line += 1) {
      if (!isGap(stats[line])) continue;
      if (start === -1) start = line;
      end = line;
    }
    return start === -1 ? { from: expected, to: expected } : { from: start, to: end + 1 };
  });
}

function spans(cuts, size) {
  const edges = [{ to: 0 }, ...cuts, { from: size }];
  return edges.slice(0, -1).map((edge, i) => ({ start: edge.to, end: edges[i + 1].from }));
}

async function cutSheet(path, { columns, rows, names }) {
  const { data, info } = await sharp(path).greyscale().raw().toBuffer({ resolveWithObject: true });
  const xs = spans(findCuts(lineStats(data, info.width, info.height, true), columns), info.width);
  const ys = spans(findCuts(lineStats(data, info.width, info.height, false), rows), info.height);
  const pieces = ys.flatMap((y) => xs.map((x) => ({ x, y })));
  await Promise.all(
    pieces.map(({ x, y }, i) =>
      sharp(path)
        .extract({ left: x.start, top: y.start, width: x.end - x.start, height: y.end - y.start })
        .resize({
          width: LONGEST_SIDE,
          height: LONGEST_SIDE,
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(`${OUTPUT}/${names[i]}.jpg`)
        .then(() => console.log(`${names[i]}.jpg  ${x.end - x.start}x${y.end - y.start}`)),
    ),
  );
}

const paths = process.argv.slice(2);
if (paths.length !== SHEETS.length) {
  console.error("Give the cast sheet and the three grids, in that order.");
  process.exit(1);
}
for (const [i, sheet] of SHEETS.entries()) await cutSheet(paths[i], sheet);
