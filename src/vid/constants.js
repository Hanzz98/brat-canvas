import { CONTAINER } from '../encoder/constants.js';
import { REVEAL_MODE } from '../brat/constants.js';

export const CONTAINERS = Object.freeze(Object.values(CONTAINER));
export const REVEAL_MODES = Object.freeze(Object.values(REVEAL_MODE));

export const DEFAULT_OUTPUT_FORMAT = CONTAINER.MP4;
export const DEFAULT_REVEAL_MODE = REVEAL_MODE.FADE;
export const DEFAULT_FPS = 25;
export const FPS_RANGE = Object.freeze({ MIN: 1, MAX: 120 });
export const DEFAULT_MAX_WIDTH = 512;
export const MIN_MAX_WIDTH = 2;
export const DEFAULT_CYCLE_PERIOD = 1;
export const MIN_REPEATS = 1;

export const DEFAULT_LYRIC = Object.freeze({
	frameDuration: 0.7,
	lastFrameDuration: 1.5,
});

export const MIN_DURATION_SECONDS = 0.05;
export const MS_PER_SECOND = 1000;
export const SECONDS_PER_MINUTE = 60;

export const TEMP_DIR_PREFIX = 'bratvid-';
export const OUTPUT_BASENAME = 'output';

export const EMOJI_SOURCE = String.raw`(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}️?\p{Emoji_Modifier}?(?:‍\p{Extended_Pictographic}️?\p{Emoji_Modifier}?)*)`;
