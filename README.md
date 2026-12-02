# brat-canvas

Generate **brat-style images and videos (MP4/GIF)** with clean text layout.
Text in → image or video out.

## ✨ Features
 * Generate **images (PNG)**
 * Generate **videos (MP4 / GIF)** with progressive text reveal
 * Smart text wrapping & justification
 * Auto font scaling (always fits inside the box)
 * **Emoji Support**: Native emoji rendering with brand selection (Apple, Google, etc.)
 * Theme support
 * Fast / memory-safe rendering modes (parallel frame processing)

## 📦 Installation

### npm
```bash
npm install brat-canvas
```

## 🖼️ Generate Image
```javascript
import { writeFile } from 'fs/promises';
import { bratGen } from 'brat-canvas';

const buf = await bratGen('kangen masa lalu ya?');

await writeFile('output.png', buf);
console.log('Done!');
```

## 🎬 Generate Video
```javascript
import { writeFile } from 'fs/promises';
import { bratVid } from 'brat-canvas/video';

const buf = await bratVid('mending tidur gweh mah', {
  outputFormat: 'mp4'
});

await writeFile('output.mp4', buf);
console.log('Done!');
```

## ⚙️ Image Options (bratGen)
```typescript
type ImageOptions = {
  theme?: string; // Theme name (e.g., 'brat', 'white')
  emojiStyle?: 'apple' | 'google' | 'twitter' | 'joypixels' | 'blob';
  // Other brands fall back to 'apple'. See "Emoji" below.
  debugMode?: boolean; // Print detailed logs (canvas, font size, lines, emoji) (default: false)

  // Layout
  W?: number; // Canvas width (default: 1024, the default theme 'white' sets 500)
  H?: number; // Canvas height (default: 1024, the default theme 'white' sets 500)
  BOX_W?: number; // Text box width (default: 500)
  BOX_H?: number; // Text box height (default: 300)
  BOX_PAD?: number; // Padding inside the box (default: 20)

  // Text behavior
  LINE_H?: number; // Line height multiplier (default: 1)
  FS_MIN?: number; // Minimum font size (default: 8)
  FS_MAX?: number; // Maximum font size (default: 170)
  BASELINE_ADJ?: number; // Vertical text adjustment, multiplier on the measured baseline (default: 1)

  // Colors
  C_BG?: string; // Background color (hex/rgb) (default: '#ffffff')
  C_BOX?: string; // Box color, the text box is filled with it when set (default: none)
  C_TEXT?: string; // Text color (default: '#000000')

  // Effects
  BLUR?: number; // Text blur amount (default: 2)

  // Fonts
  FONT_NAME?: string; // Font family name (default: 'Arial Narrow'), must match the family name of a registered font
  FONT_WEIGHT?: string | number; // (default: 400)
  FALLBACK_FONT?: string; // (default: 'Arial, sans-serif')
  fontPaths?: string[]; // Array of paths to local .ttf/.otf files

  // Text region & layout
  REGION?: { x?: number; y?: number; width?: number; height?: number }; // Text region in px, missing fields use the text box (default: null)
  FIXED_FS?: number; // Fixed font size, skips automatic fitting (default: null)
  LAYOUT?: 'wrap' | 'diamond'; // (default: 'wrap')
  ALIGN?: 'left' | 'center' | 'justify'; // (default: 'justify')
  VALIGN?: 'top' | 'center'; // (default: 'top')

  // Text extras
  CASE?: 'none' | 'upper'; // (default: 'none')
  MAX_CHARS?: number; // Truncate the text after N characters (default: null)
  MIRROR?: boolean; // Flip the text horizontally (default: false)

  // Artwork
  ART?: ImageSource; // Image drawn behind the text
  ART_MAX_H?: number; // Max height of ART in px (default: 400)
  OVERLAY?: ImageSource; // Image drawn on top of the whole canvas

  // Emoji & animation
  emojis?: Record<string, ImageSource>; // Custom image per emoji character, see "Emoji" below
  reveal?: { progress: number; mode?: 'fade' | 'rise' }; // Animates the last word, progress from 0 to 1 (default: none)

  // ImageSource = local path or asset name | http(s) URL | Buffer | Image
}
```

### Input
`bratGen` takes a string, or an array of spans. A span can set its own `color` and `font`:
```javascript
bratGen([
  { text: 'kangen ' },
  { text: 'banget', color: '#ff0000', font: 'Brat Font' },
]);
```
A `font` value is a font family name, so register the font with `fontPaths` or install it first.

### Option Aliases (bratGen)
Each alias can be used in place of its option name. If an alias and its option name are both set, the option name wins.

| Alias | Option |
|---|---|
| `bg`, `bgColor`, `backgroundColor` | `C_BG` |
| `box`, `boxColor` | `C_BOX` |
| `text`, `textColor`, `fontColor` | `C_TEXT` |
| `blur`, `blurRadius` | `BLUR` |
| `fontSizeMin` | `FS_MIN` |
| `fontSizeMax`, `maxFontSize` | `FS_MAX` |
| `padding`, `pad` | `BOX_PAD` |
| `lineHeight` | `LINE_H` |
| `baselineAdjust` | `BASELINE_ADJ` |
| `width`, `height` | `W`, `H` |
| `boxWidth`, `boxHeight` | `BOX_W`, `BOX_H` |
| `fontWeight` | `FONT_WEIGHT` |
| `fontName` | `FONT_NAME` |
| `fallbackFont` | `FALLBACK_FONT` |
| `artwork` | `ART` |
| `overlay` | `OVERLAY` |
| `maxChars` | `MAX_CHARS` |
| `valign` | `VALIGN` |
| `align` | `ALIGN` |
| `region` | `REGION` |

## ⚙️ Video Options (bratVid)
```typescript
type VideoOptions = {
  outputFormat?: 'mp4' | 'webm' | 'gif'; // default: 'mp4'
  fast_progress?: boolean; // parallel rendering (faster but uses more RAM) (default: false)
  debugMode?: boolean; // Print detailed logs (tokens, layers, frames, durations) (default: false)

  // Lyric & Timing Controls
  lyric?: {
    maxWordPerLayer?: number; // Max words per layer before reveal resets (default: Infinity = 1 layer)

    // Choose one timing option:
    frameDuration?: number; // flat duration per frame (default: 0.7s)
    lastFrameDuration?: number; // hold time for last frame of each layer (default: 1.5s)
    bpm?: number; // auto-calculate duration based on Beats Per Minute
    tempo?: number[]; // array of durations (seconds) per token
    timestamps?: number[]; // array of absolute timestamps (ms) for each word
  };

  // Callback & Control
  onProgress?: (data: { current: number, total: number, text: string }) => void;
  signal?: AbortSignal; // used to cancel the generation process

  // Styling
  theme?: string;
  brat?: ImageOptions; // forwarded to bratGen for every frame

  // Output
  fps?: number; // Integer from 1 to 120 (default: 25)
  maxWidth?: number | null; // Max output width in px, null removes the limit (default: 512)
  encoding?: {
    codec?: 'libx264' | 'libx265' | 'libvpx-vp9' | 'gif';
    preset?: string;
    crf?: number;
    bitrate?: string;
    pixelFormat?: string; // (default: 'yuv420p')
    colorMatrix?: string; // (default: 'bt709')
    audioCodec?: 'aac' | 'libopus';
    audioBitrate?: string;
    extraArgs?: string[]; // Extra ffmpeg arguments, appended before the output path
  };
  audio?: { path: string; start?: number; duration?: number }; // Audio track, start and duration in seconds

  // Animation & viewport
  viewport?: 'desktop' | 'mobile'; // (default: 'desktop')
  reveal?: { mode?: 'fade' | 'rise'; frames?: number }; // (default: { mode: 'fade', frames: 0 })
  cycle?: { period?: number; bg?: [number, string][]; text?: [number, string][] }; // Overrides the theme's CYCLE, set null to disable
}
```

### Video Extras

| Option | Default | Description |
|---|---|---|
| `fps` | `25` | Frames per second, integer from 1 to 120 |
| `maxWidth` | `512` | Output width in px. The height keeps the aspect ratio and both sides stay even. `null` removes the limit |
| `encoding` | `{}` | ffmpeg settings. mp4 uses `libx264` with `preset: 'veryfast'` and `crf: 18` by default. webm uses `libvpx-vp9` with `crf: 32` by default |
| `audio` | `null` | `path` is resolved from the current directory, then from the package assets folder. The video ends with the shorter of the two streams |
| `viewport` | `'desktop'` | `'mobile'` applies the theme's mobile overrides |
| `reveal` | `{}` | `mode` is `'fade'` or `'rise'`. `frames` is how many frames each new word takes to appear. `0` means no animation |
| `cycle` | theme `CYCLE` | Animates the colors over time. `period` is in seconds (default: 1). `bg` and `text` are arrays of `[position, '#hex']` stops, where position goes from 0 to 1 |

`gif` does not support `audio`, and its `encoding.codec` can only be `'gif'` or left out.

```javascript
bratVid('teks', {
  outputFormat: 'webm',
  fps: 30,
  maxWidth: 720,
  encoding: { crf: 28 },
  audio: { path: 'track.mp3', start: 12, duration: 8 },
  reveal: { mode: 'rise', frames: 5 },
  cycle: {
    period: 4,
    bg: [[0, '#ff0000'], [0.5, '#0000ff'], [1, '#ff0000']],
  },
});
```

## 🧠 Advanced Options Explained

**fast_progress** Renders several frames at the same time (up to 8, limited by the number of CPU cores). Output is identical to the default mode. Rendering is done in batches, so memory use is bounded by the batch size, not by the video length.
```javascript
bratVid('teks', { fast_progress: true });
```

**BPM (Beats Per Minute)** Sync word reveals to the beat of a track automatically.
```javascript
lyric: { bpm: 120 }
```

**Timestamps** Used for precise lyric syncing. Accepts an array of absolute time in milliseconds.
```javascript
lyric: { timestamps: [0, 450, 900, 1350] }
```

**maxWordPerLayer** Resets the progressive reveal every N words. Useful for lyric videos where each line should appear independently.
```javascript
lyric: { maxWordPerLayer: 5 }

// tokens: [A, B, C, D, E, F, G]  maxWordPerLayer: 3
// layer 1 frames → "A" · "A B" · "A B C"
// layer 2 frames → "D" · "D E" · "D E F"
// layer 3 frames → "G"
```

**onProgress** Useful for creating progress bars in CLI or web interfaces.
```javascript
onProgress: ({ current, total, text }) => {
  console.log(`Processing frame ${current}/${total}: ${text}`);
}
```

**fontPaths** Register local font files without needing to install them on the host system. Then refer to the font by its family name with `FONT_NAME`.
```javascript
bratGen('teks', {
  fontPaths: ['./assets/fonts/BratFont-Bold.ttf'],
  FONT_NAME: 'Brat Font',
});
```
A missing file only produces a warning, and the default font is used.

**C_BOX** Fills the text box with a color. Useful for a solid label behind the text.
```javascript
bratGen('teks', { C_BOX: '#8ace00', C_BG: '#000000' });
```

**debugMode** Prints detailed internal logs. Available on both `bratGen` and `bratVid`.
```javascript
// image
bratGen('teks', { debugMode: true });

// video
bratVid('teks', { debugMode: true });
```

## 😀 Emoji
Bundled emoji images are available for `apple`, `google`, `twitter`, `joypixels`, and `blob`. Any other `emojiStyle` value falls back to `apple`, and a debug log shows which brand was used. Override the image for a specific emoji in two ways:
* `registerEmoji(char, source)` applies to every call.
* `emojis: { [char]: source }` in the image options applies to a single call.

Resolution order: the `emojis` option, then `registerEmoji`, then the bundled image. A `source` can be a local path, an http(s) URL, a Buffer, or an Image.
```javascript
bratGen('api 🔥', { emojis: { '🔥': './assets/fire.png' } });
```

## 🧪 Full Example (Lyric Sync)
```javascript
import { writeFile } from 'fs/promises';
import { bratVid } from 'brat-canvas/video';

const vid = await bratVid('akugweh hann', {
  fast_progress: true,
  theme: 'brat',
  debugMode: true,
  lyric: {
    bpm: 130,
    maxWordPerLayer: 5,
    lastFrameDuration: 2,
  },
  onProgress: (p) => console.log(`Progress: ${p.current}/${p.total}`),
  brat: {
    BLUR: 3,
    emojiStyle: 'twitter'
  }
});

await writeFile('akugweh.mp4', vid);
```

## 🛠 Requirements
 * Node.js 18+
 * **ffmpeg** must be installed and available in your system's PATH
```bash
ffmpeg -version
```

## License
MIT
