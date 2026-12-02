import { fontString } from '../font/index.js';
import {
	BASELINE_FALLBACK_RATIO,
	BASELINE_PROBE,
	EMOJI_RATIO,
	SPACE,
} from './constants.js';

export function measureSegs(ctx, segs, size, cfg) {
	let width = 0;
	let run = '';
	let family = null;

	const flush = () => {
		if (!run) return;
		ctx.font = fontString(size, family, cfg.FONT_WEIGHT, cfg.FALLBACK);
		width += ctx.measureText(run).width;
		run = '';
	};

	for (const seg of segs) {
		if (seg.type === 'emoji') {
			flush();
			width += size * EMOJI_RATIO;
			continue;
		}
		if (seg.family !== family) {
			flush();
			family = seg.family;
		}
		run += seg.value;
	}

	flush();
	return width;
}

export function spaceWidth(ctx, size, cfg) {
	ctx.font = fontString(size, cfg.FONT, cfg.FONT_WEIGHT, cfg.FALLBACK);
	return ctx.measureText(SPACE).width;
}

export function lineWidth(ctx, line, size, cfg, spaceW) {
	return line.reduce((sum, token, i) => {
		const gap = i < line.length - 1 && token.space ? spaceW : 0;
		return sum + measureSegs(ctx, token.segs, size, cfg) + gap;
	}, 0);
}

export function baselineOffset(ctx, size, lineHeight, cfg) {
	if (cfg.BASELINE_ADJ != null) return cfg.BASELINE_ADJ * size;

	ctx.font = fontString(size, cfg.FONT, cfg.FONT_WEIGHT, cfg.FALLBACK);
	const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = ctx.measureText(BASELINE_PROBE);

	if (typeof ascent === 'number' && typeof descent === 'number') {
		return (lineHeight - (ascent + descent)) / 2 + ascent;
	}
	return BASELINE_FALLBACK_RATIO * size;
}
