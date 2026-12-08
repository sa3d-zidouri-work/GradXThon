// Where everything sits on a framed snapshot, in the two shapes people share: a post (4:5,
// Instagram and X feeds) and a story (9:16, Snapchat, Instagram stories, WhatsApp status).
// Plain numbers, so the layout is easy to test and to tune. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).

export type FrameFormat = "post" | "story";

export const frameFormats: FrameFormat[] = ["post", "story"];

/** How round the photo's corners are. */
export const frameCorner = 36;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FrameLayout {
  width: number;
  height: number;
  /** Space from the picture's edges to the frame's edges. */
  margin: number;
  /** The KFUPM lockup and the class label. */
  headerTop: number;
  photo: Box;
  /** Baselines of the words under the photo, from the top of the frame. */
  lines: { stationOf: number; title: number; name: number; chip: number };
  /** The row of station dots and the hashtags at the foot. */
  dotsY: number;
  hashtagsY: number;
  stampRadius: number;
}

export const frameLayouts: Record<FrameFormat, FrameLayout> = {
  post: {
    width: 1080,
    height: 1350,
    margin: 60,
    headerTop: 50,
    photo: { x: 60, y: 180, width: 960, height: 720 },
    lines: { stationOf: 966, title: 1046, name: 1112, chip: 1140 },
    dotsY: 1250,
    hashtagsY: 1306,
    stampRadius: 104,
  },
  story: {
    width: 1080,
    height: 1920,
    margin: 60,
    headerTop: 110,
    photo: { x: 60, y: 260, width: 960, height: 1130 },
    lines: { stationOf: 1466, title: 1552, name: 1626, chip: 1660 },
    dotsY: 1800,
    hashtagsY: 1862,
    stampRadius: 116,
  },
};

/**
 * The part of a picture that fills a box without stretching (like CSS object-fit: cover):
 * centered side to side, and a little above the middle top to bottom, where faces usually are.
 */
export function coverCrop(sourceWidth: number, sourceHeight: number, box: Box): Box {
  const scale = Math.max(box.width / sourceWidth, box.height / sourceHeight);
  const width = box.width / scale;
  const height = box.height / scale;
  return { x: (sourceWidth - width) / 2, y: (sourceHeight - height) * 0.4, width, height };
}
