export const SPACE = ' ';
export const BREAK_AFTER = new Set(['-', '‐', '–', '—']);
export const WHITESPACE_PATTERN = /\s+/g;
export const LEADING_SPACES_PATTERN = /^ +/;
export const TRAILING_SPACES_PATTERN = / +$/;

export const LAYOUT = Object.freeze({
	WRAP: 'wrap',
	DIAMOND: 'diamond',
});

export const ALIGN = Object.freeze({
	LEFT: 'left',
	CENTER: 'center',
	JUSTIFY: 'justify',
});

export const VALIGN = Object.freeze({
	TOP: 'top',
	CENTER: 'center',
});

export const CASE = Object.freeze({
	NONE: 'none',
	UPPER: 'upper',
});

export const REVEAL_MODE = Object.freeze({
	FADE: 'fade',
	RISE: 'rise',
});

export const EMOJI_RATIO = 1.2;
export const EMOJI_TOP_RATIO = 0.1;
export const BASELINE_FALLBACK_RATIO = 0.85;
export const BASELINE_PROBE = 'Hg';
export const TEXT_BASELINE = 'alphabetic';
export const REVEAL_EASE_POWER = 3;
export const REVEAL_RISE_RATIO = 0.3;
export const DIAMOND_SIZE_START = 1;
export const MIN_ROW_SIZE = 1;
