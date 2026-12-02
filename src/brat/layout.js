import { ALIGN, DIAMOND_SIZE_START, LAYOUT, MIN_ROW_SIZE } from './constants.js';
import { lineWidth, measureSegs, spaceWidth } from './measure.js';

export function wrap(ctx, tokens, maxW, size, cfg, spaceW) {
	const lines = [];
	let line = [];
	let width = 0;

	for (const token of tokens) {
		const w = measureSegs(ctx, token.segs, size, cfg);

		if (!line.length) {
			line = [token];
			width = w;
			continue;
		}

		const prev = line[line.length - 1];
		const gap = prev.space ? spaceW : 0;

		if (prev.brk && width + gap + w > maxW) {
			lines.push(line);
			line = [token];
			width = w;
		} else {
			line.push(token);
			width += gap + w;
		}
	}

	if (line.length) lines.push(line);
	return lines;
}

export function diamondRows(tokens) {
	const n = tokens.length;
	const root = Math.floor(Math.sqrt(n));
	const sizes = Array.from({ length: root }, (_, i) => DIAMOND_SIZE_START + i);
	const tail = root * root === n ? root - 1 : root;
	for (let j = tail; j >= MIN_ROW_SIZE; j--) sizes.push(j);

	const rows = [];
	let start = 0;
	for (const size of sizes) {
		if (start >= n) break;
		rows.push(tokens.slice(start, start + size));
		start += size;
	}
	while (start < n) {
		rows.push(tokens.slice(start, start + MIN_ROW_SIZE));
		start += MIN_ROW_SIZE;
	}

	return rows.map(row => row.map((token, i) => ({ ...token, space: i < row.length - 1 })));
}

export function layoutTokens(ctx, tokens, cfg, size, maxW) {
	const spaceW = spaceWidth(ctx, size, cfg);
	const lines = cfg.LAYOUT === LAYOUT.DIAMOND
		? diamondRows(tokens)
		: wrap(ctx, tokens, maxW, size, cfg, spaceW);
	return { lines, spaceW };
}

export function resolveRegion(cfg) {
	const def = {
		x: (cfg.W - cfg.BOX_W) / 2 + cfg.BOX_PAD,
		y: (cfg.H - cfg.BOX_H) / 2 + cfg.BOX_PAD,
		width: cfg.BOX_W - cfg.BOX_PAD * 2,
		height: cfg.BOX_H - cfg.BOX_PAD * 2,
	};
	const r = cfg.REGION ?? {};
	return {
		x: r.x ?? def.x,
		y: r.y ?? def.y,
		width: r.width ?? def.width,
		height: r.height ?? def.height,
	};
}

export function fitSize(ctx, tokens, cfg, region) {
	if (cfg.FIXED_FS) return cfg.FIXED_FS;

	let lo = cfg.FS_MIN;
	let hi = cfg.FS_MAX;
	let best = lo;

	while (lo <= hi) {
		const size = (lo + hi) >> 1;
		const { lines, spaceW } = layoutTokens(ctx, tokens, cfg, size, region.width);
		const width = Math.max(...lines.map(line => lineWidth(ctx, line, size, cfg, spaceW)));
		const height = lines.length * size * cfg.LINE_H;

		if (width <= region.width && height <= region.height) {
			best = size;
			lo = size + 1;
		} else {
			hi = size - 1;
		}
	}

	return best;
}

export function place(ctx, cfg, lines, size, spaceW, regionW, x0) {
	const widths = lines.map(line => lineWidth(ctx, line, size, cfg, spaceW));
	const diamond = cfg.LAYOUT === LAYOUT.DIAMOND;
	const multi = lines.length > 1;

	const spanW = diamond ? Math.max(...widths) : multi ? regionW : widths[0];
	const spanX = diamond
		? x0 + regionW - spanW
		: cfg.ALIGN === ALIGN.CENTER
			? x0 + (regionW - spanW) / 2
			: x0;
	const justify = !diamond && cfg.ALIGN === ALIGN.JUSTIFY && multi;

	const placed = lines.map((line, i) => {
		const gaps = justify ? line.slice(0, -1).filter(token => token.space).length : 0;
		const x = !diamond && cfg.ALIGN === ALIGN.CENTER ? spanX + (spanW - widths[i]) / 2 : spanX;
		return { line, x, extra: gaps ? (spanW - widths[i]) / gaps : 0 };
	});

	return { placed, spanX, spanW };
}
