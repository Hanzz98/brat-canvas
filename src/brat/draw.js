import { loadRef } from '../asset/load.js';
import { fontString } from '../font/index.js';
import {
	EMOJI_RATIO,
	EMOJI_TOP_RATIO,
	REVEAL_EASE_POWER,
	REVEAL_MODE,
	REVEAL_RISE_RATIO,
} from './constants.js';
import { measureSegs } from './measure.js';

const flushRun = (ctx, state, cfg, size) => {
	if (!state.run) return;
	ctx.font = fontString(size, state.style.family, cfg.FONT_WEIGHT, cfg.FALLBACK);
	ctx.fillStyle = state.style.color;
	ctx.fillText(state.run, state.cursor, state.y);
	state.cursor += ctx.measureText(state.run).width;
	state.run = '';
};

export function drawSegs(ctx, segs, x, y, size, cfg, cache) {
	const state = { cursor: x, y, run: '', style: null };

	for (const seg of segs) {
		if (seg.type === 'emoji') {
			flushRun(ctx, state, cfg, size);
			const s = size * EMOJI_RATIO;
			const img = cache.get(seg.value);
			if (img) ctx.drawImage(img, state.cursor, y - size + size * EMOJI_TOP_RATIO, s, s);
			state.cursor += s;
			continue;
		}

		if (state.style && (state.style.family !== seg.family || state.style.color !== seg.color)) {
			flushRun(ctx, state, cfg, size);
		}
		state.style = { family: seg.family, color: seg.color };
		state.run += seg.value;
	}

	flushRun(ctx, state, cfg, size);
}

export function drawLine(ctx, line, x, y, size, cfg, spaceW, extra, cache, anim) {
	let cursor = x;

	line.forEach((token, i) => {
		const animated = anim && token.index === anim.index;
		if (animated) ctx.globalAlpha = anim.alpha;

		drawSegs(ctx, token.segs, cursor, animated ? y + anim.dy : y, size, cfg, cache);

		if (animated) ctx.globalAlpha = 1;
		cursor += measureSegs(ctx, token.segs, size, cfg);
		if (i < line.length - 1 && token.space) cursor += spaceW + extra;
	});
}

export function revealState(reveal, count, size) {
	if (!reveal || typeof reveal.progress !== 'number' || reveal.progress >= 1 || !count) return null;
	const p = 1 - Math.pow(1 - Math.max(0, reveal.progress), REVEAL_EASE_POWER);
	return {
		index: count - 1,
		alpha: p,
		dy: reveal.mode === REVEAL_MODE.RISE ? (1 - p) * size * REVEAL_RISE_RATIO : 0,
	};
}

export async function drawImageFit(ctx, cfg, ref, maxH) {
	const img = await loadRef(ref);
	if (!img) return;

	const scale = Math.min(1, cfg.W / img.width, maxH / img.height);
	const w = img.width * scale;
	const h = img.height * scale;
	ctx.drawImage(img, (cfg.W - w) / 2, (cfg.H - h) / 2, w, h);
}
