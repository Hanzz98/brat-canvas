import { DEFAULT_THEME, DEFAULT_VIEWPORT, PREFIX } from '../config/constants.js';
import { prefixedError } from '../utils/error.js';
import {
	CONTAINERS,
	DEFAULT_FPS,
	DEFAULT_MAX_WIDTH,
	DEFAULT_OUTPUT_FORMAT,
	DEFAULT_REVEAL_MODE,
	FPS_RANGE,
	MIN_MAX_WIDTH,
	REVEAL_MODES,
} from './constants.js';

const fail = message => {
	throw prefixedError(PREFIX.VID, message);
};

export function parseOptions(options) {
	const {
		outputFormat = DEFAULT_OUTPUT_FORMAT,
		theme = DEFAULT_THEME,
		viewport = DEFAULT_VIEWPORT,
		fps = DEFAULT_FPS,
		maxWidth = DEFAULT_MAX_WIDTH,
		encoding = {},
		audio = null,
		reveal = {},
		cycle,
		brat = {},
		lyric = {},
		debugMode = false,
		onProgress,
		signal,
	} = options;

	const revealMode = reveal.mode ?? DEFAULT_REVEAL_MODE;

	if (!CONTAINERS.includes(outputFormat)) {
		fail(`outputFormat must be one of: ${CONTAINERS.join(', ')}`);
	}
	if (!Number.isInteger(fps) || fps < FPS_RANGE.MIN || fps > FPS_RANGE.MAX) {
		fail(`fps must be an integer from ${FPS_RANGE.MIN} to ${FPS_RANGE.MAX}`);
	}
	if (maxWidth !== null && (!Number.isInteger(maxWidth) || maxWidth < MIN_MAX_WIDTH)) {
		fail(`maxWidth must be an integer of at least ${MIN_MAX_WIDTH}, or null`);
	}
	if (!REVEAL_MODES.includes(revealMode)) {
		fail(`reveal.mode must be one of: ${REVEAL_MODES.join(', ')}`);
	}

	return {
		outputFormat,
		theme,
		viewport,
		fps,
		maxWidth,
		encoding,
		audio,
		cycle,
		brat,
		lyric,
		debugMode,
		onProgress,
		signal,
		revealFrames: Math.max(0, Math.round(reveal.frames ?? 0)),
		revealMode,
	};
}
