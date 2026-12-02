import { createCanvas } from '@napi-rs/canvas';
import { DEFAULT_EMOJI_STYLE, PREFIX } from '../config/constants.js';
import { registerFonts } from '../font/index.js';
import { createLogger } from '../utils/logger.js';
import { buildConfig } from './config.js';
import { drawImageFit } from './draw.js';
import { normalizeSpans } from './spans.js';
import { drawText } from './text.js';

const paint = async (input, options) => {
	const { debugMode = false, emojiStyle = DEFAULT_EMOJI_STYLE, emojis, reveal = null } = options;
	const log = createLogger(PREFIX.BRAT, debugMode);

	const cfg = buildConfig(options);
	registerFonts();

	const canvas = createCanvas(cfg.W, cfg.H);
	const ctx = canvas.getContext('2d');
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';

	ctx.fillStyle = cfg.C_BG;
	ctx.fillRect(0, 0, cfg.W, cfg.H);

	if (cfg.ART) await drawImageFit(ctx, cfg, cfg.ART, cfg.ART_MAX_H);

	const spans = normalizeSpans(input, cfg);
	if (spans.length) await drawText(ctx, cfg, spans, { emojiStyle, emojis, reveal }, log);

	if (cfg.OVERLAY) await drawImageFit(ctx, cfg, cfg.OVERLAY, cfg.H);

	log.debug('render done');
	return { canvas, ctx, cfg };
};

export async function bratGen(input, options = {}) {
	const { canvas } = await paint(input, options);
	return canvas.encode('png');
}

export async function bratGenRaw(input, options = {}) {
	const { ctx, cfg } = await paint(input, options);
	const { data } = ctx.getImageData(0, 0, cfg.W, cfg.H);
	return {
		width: cfg.W,
		height: cfg.H,
		data: Buffer.from(data.buffer, data.byteOffset, data.byteLength),
	};
}
