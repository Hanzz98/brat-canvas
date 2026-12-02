import { emojiImage } from '../emoji/index.js';
import { fontString } from '../font/index.js';
import { drawLine, revealState } from './draw.js';
import { fitSize, layoutTokens, place, resolveRegion } from './layout.js';
import { baselineOffset } from './measure.js';
import { TEXT_BASELINE, VALIGN } from './constants.js';
import { buildTokens } from './tokens.js';

const describeLine = line =>
	line.map(token => token.segs.map(seg => seg.value).join('') + (token.space ? ' ' : '')).join('').trimEnd();

const loadEmojiCache = async (tokens, brand, custom) => {
	const chars = new Set();
	for (const token of tokens) {
		for (const seg of token.segs) {
			if (seg.type === 'emoji') chars.add(seg.value);
		}
	}

	const cache = new Map();
	await Promise.all(
		[...chars].map(async char => {
			const img = await emojiImage(char, brand, custom);
			if (img) cache.set(char, img);
		})
	);
	return cache;
};

export async function drawText(ctx, cfg, spans, opts, log) {
	const tokens = buildTokens(spans, cfg);
	if (!tokens.length) return;

	const cache = await loadEmojiCache(tokens, opts.emojiStyle, opts.emojis);
	const region = resolveRegion(cfg);
	const size = fitSize(ctx, tokens, cfg, region);
	const { lines, spaceW } = layoutTokens(ctx, tokens, cfg, size, region.width);

	const lineHeight = size * cfg.LINE_H;
	const blockH = lines.length * lineHeight;
	const top = cfg.VALIGN === VALIGN.CENTER
		? region.y + (region.height - blockH) / 2
		: region.y;

	ctx.font = fontString(size, cfg.FONT, cfg.FONT_WEIGHT, cfg.FALLBACK);
	const y0 = top + baselineOffset(ctx, size, lineHeight, cfg);

	const { placed, spanX, spanW } = place(ctx, cfg, lines, size, spaceW, region.width, region.x);
	const anim = revealState(opts.reveal, tokens.length, size);

	log.debug(`fontSize: ${size}, lines: ${lines.length}, layout: ${cfg.LAYOUT}`);
	lines.forEach((line, i) => log.debug(`line ${i + 1}: ${describeLine(line)}`));

	ctx.save();
	if (cfg.MIRROR) {
		const cx = spanX + spanW / 2;
		ctx.translate(2 * cx, 0);
		ctx.scale(-1, 1);
	}
	if (cfg.BLUR > 0) ctx.filter = `blur(${cfg.BLUR}px)`;
	ctx.textBaseline = TEXT_BASELINE;

	placed.forEach(({ line, x, extra }, i) =>
		drawLine(ctx, line, x, y0 + i * lineHeight, size, cfg, spaceW, extra, cache, anim)
	);

	ctx.restore();
}
