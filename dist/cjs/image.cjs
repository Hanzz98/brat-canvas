'use strict';

var canvas = require('@napi-rs/canvas');
var fs = require('fs');
var path = require('path');
var url = require('url');
var https = require('https');
var module$1 = require('module');

var _documentCurrentScript = typeof document !== 'undefined' ? document.currentScript : null;
function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var https__default = /*#__PURE__*/_interopDefault(https);

const PREFIX = Object.freeze({
	BRAT: '[brat]',
	VID: '[bratVid]',
});

const VIEWPORT = Object.freeze({
	DESKTOP: 'desktop',
	MOBILE: 'mobile',
});

const DEFAULT_THEME = 'white';
const DEFAULT_VIEWPORT = VIEWPORT.DESKTOP;
const DEFAULT_EMOJI_STYLE = 'apple';

const HTTP_USER_AGENT = 'curl/8.4.0';
const HTTP_ERROR_STATUS = 400;

const PACKAGE_ROOT = url.fileURLToPath(new URL('../..', (typeof document === 'undefined' ? require('u' + 'rl').pathToFileURL(__filename).href : (_documentCurrentScript && _documentCurrentScript.tagName.toUpperCase() === 'SCRIPT' && _documentCurrentScript.src || new URL('image.cjs', document.baseURI).href))));

const searchRoots = () => [process.cwd(), PACKAGE_ROOT];

function findAsset(ref) {
	if (path.isAbsolute(ref)) return fs.existsSync(ref) ? ref : null;
	for (const root of searchRoots()) {
		const path$1 = path.join(root, ref);
		if (fs.existsSync(path$1)) return path$1;
	}
	return null;
}

const prefixedError = (prefix, message) => new Error(`${prefix} ${message}`);

const createLogger = (prefix, debugMode = false) => ({
	debug: (...args) => {
		if (debugMode) console.log(prefix, ...args);
	},
	info: (...args) => console.log(prefix, ...args),
	warn: (...args) => console.warn(prefix, ...args),
	error: (...args) => console.error(prefix, ...args),
});

const FONT = Object.freeze({
	ARIAL_NARROW: 'Arial Narrow',
	COMPACTA_BLACK: 'Compacta Black',
	DRUK_COND_SUPER: 'Druk Cond Super',
});

const DEFAULT_FONT_FILES = Object.freeze({
	[FONT.ARIAL_NARROW]: 'assets/arialnarrow.ttf',
	[FONT.COMPACTA_BLACK]: 'assets/compacta-black.ttf',
	[FONT.DRUK_COND_SUPER]: 'assets/druk-cond-super.ttf',
});

const log$3 = createLogger(PREFIX.BRAT);
let initialized = false;

function registerFont(family, file) {
	const path = findAsset(file);
	if (!path) throw prefixedError(PREFIX.BRAT, `font not found: ${file}`);
	canvas.GlobalFonts.registerFromPath(path, family);
	return family;
}

function registerFonts() {
	if (initialized) return;
	initialized = true;

	for (const [family, file] of Object.entries(DEFAULT_FONT_FILES)) {
		try {
			registerFont(family, file);
			log$3.info(`font loaded: ${family}`);
		} catch (err) {
			log$3.warn(`failed to load font "${family}": ${err.message}`);
		}
	}
}

function fontString(size, family, weight, fallback) {
	const name = canvas.GlobalFonts.has(family) ? `"${family}", ${fallback}` : fallback;
	return `${weight} ${size}px ${name}`;
}

const solid = (bg, text) => ({ C_BG: bg, C_TEXT: text });

const BASE = {
	W: 500,
	H: 300,
	BOX_W: 500,
	BOX_H: 300,
	BOX_PAD: 20,
	REGION: null,
	FS_MIN: 8,
	FS_MAX: 170,
	FIXED_FS: null,
	LINE_H: 1,
	BASELINE_ADJ: null,
	FONT: FONT.ARIAL_NARROW,
	FONT_WEIGHT: 400,
	FALLBACK: 'Arial, sans-serif',
	BLUR: 2,
	LAYOUT: 'wrap',
	ALIGN: 'justify',
	VALIGN: 'top',
	CASE: 'none',
	MIRROR: false,
	MAX_CHARS: null,
	ART: null,
	ART_MAX_H: 400,
	OVERLAY: null,
	C_BG: '#ffffff',
	C_TEXT: '#000000',
};

const ALIASES = {
	bg: 'C_BG',
	bgColor: 'C_BG',
	backgroundColor: 'C_BG',
	text: 'C_TEXT',
	textColor: 'C_TEXT',
	fontColor: 'C_TEXT',
	blur: 'BLUR',
	blurRadius: 'BLUR',
	fontSizeMin: 'FS_MIN',
	fontSizeMax: 'FS_MAX',
	maxFontSize: 'FS_MAX',
	padding: 'BOX_PAD',
	pad: 'BOX_PAD',
	lineHeight: 'LINE_H',
	baselineAdjust: 'BASELINE_ADJ',
	width: 'W',
	height: 'H',
	boxWidth: 'BOX_W',
	boxHeight: 'BOX_H',
	fontWeight: 'FONT_WEIGHT',
	artwork: 'ART',
	overlay: 'OVERLAY',
	maxChars: 'MAX_CHARS',
	valign: 'VALIGN',
	align: 'ALIGN',
	region: 'REGION',
};

const COLOR_NAMES = {
	charcoal: ['#36454f', '#ffffff'],
	slate: ['#708090', '#ffffff'],
	ice: ['#d6eaf8', '#000000'],
	brat: ['#8ace00', '#000000'],
	neon: ['#39ff14', '#000000'],
	lime: ['#00ff00', '#000000'],
	mint: ['#98ff98', '#000000'],
	crimson: ['#dc143c', '#ffffff'],
	coral: ['#ff6b6b', '#ffffff'],
	ruby: ['#9b111e', '#ffffff'],
	maroon: ['#800000', '#ffffff'],
	rose: ['#ff007f', '#ffffff'],
	pink: ['#ff69b4', '#ffffff'],
	bubblegum: ['#fe5bac', '#ffffff'],
	peach: ['#ffcba4', '#000000'],
	lavender: ['#e6e6fa', '#000000'],
	purple: ['#6a0dad', '#ffffff'],
	grape: ['#6f2da8', '#ffffff'],
	indigo: ['#4b0082', '#ffffff'],
	midnight: ['#191970', '#ffffff'],
	navy: ['#001f3f', '#ffffff'],
	sky: ['#87ceeb', '#000000'],
	cyan: ['#00ffff', '#000000'],
	teal: ['#008080', '#ffffff'],
	forest: ['#228b22', '#ffffff'],
	emerald: ['#009b77', '#ffffff'],
	olive: ['#808000', '#ffffff'],
	orange: ['#ff6600', '#ffffff'],
	amber: ['#ffbf00', '#000000'],
	gold: ['#ffd700', '#000000'],
	chocolate: ['#7b3f00', '#ffffff'],
	coffee: ['#6f4e37', '#ffffff'],
	sand: ['#c2b280', '#000000'],
};

const COLOR_THEMES = Object.fromEntries(
	Object.entries(COLOR_NAMES).map(([name, [bg, text]]) => [name, solid(bg, text)])
);

const RED_BG = [
	[0, '#0000ff'], [0.15, '#0000ff'],
	[0.3, '#000000'], [0.45, '#000000'],
	[0.6, '#ff0000'], [0.75, '#ff0000'],
	[0.85, '#00ff00'], [0.95, '#00ff00'],
	[1, '#0000ff'],
];

const RED_TEXT = [
	[0, '#00ff00'], [0.15, '#00ff00'],
	[0.3, '#ffffff'], [0.45, '#ffffff'],
	[0.6, '#0000ff'], [0.75, '#0000ff'],
	[0.85, '#ff0000'], [0.95, '#ff0000'],
	[1, '#00ff00'],
];

const WEB_THEMES = {
	white: {
		W: 500,
		H: 500,
		...solid('#ffffff', '#000000'),
		mobile: { W: 350, H: 350, BOX_W: 350, BOX_H: 350, BOX_PAD: 0 },
	},
	green: {
		W: 1366,
		H: 500,
		BOX_W: 1366,
		BOX_H: 500,
		BOX_PAD: 0,
		FIXED_FS: 68,
		ALIGN: 'center',
		VALIGN: 'center',
		...solid('#8acf00', '#000000'),
		mobile: { W: 390, BOX_W: 390, FIXED_FS: 58 },
	},
	black: {
		W: 500,
		H: 500,
		BOX_H: 500,
		LAYOUT: 'diamond',
		ALIGN: 'left',
		MIRROR: true,
		BLUR: 1.5,
		FS_MAX: 65,
		MAX_CHARS: 450,
		...solid('#8acf00', '#000000'),
		mobile: { W: 350, H: 350, BOX_W: 350, BOX_H: 350, BOX_PAD: 20 },
	},
	strike: {
		W: 500,
		H: 500,
		BOX_H: 500,
		ALIGN: 'center',
		BLUR: 1.5,
		MAX_CHARS: 70,
		OVERLAY: 'assets/art/strike.png',
		...solid('#8acf00', '#000000'),
		mobile: { W: 350, H: 350, BOX_W: 350, BOX_H: 350, BOX_PAD: 20, FS_MAX: 100 },
	},
	blue: {
		W: 1366,
		H: 500,
		BOX_W: 1366,
		BOX_H: 500,
		BOX_PAD: 0,
		FONT: FONT.COMPACTA_BLACK,
		CASE: 'upper',
		ALIGN: 'center',
		VALIGN: 'center',
		FS_MAX: 230,
		BLUR: 0,
		MAX_CHARS: 20,
		...solid('#0a00ad', '#de0100'),
		mobile: { W: 390, BOX_W: 390 },
	},
	red: {
		W: 1366,
		H: 300,
		BOX_W: 1366,
		BOX_H: 300,
		FONT: FONT.DRUK_COND_SUPER,
		CASE: 'upper',
		ALIGN: 'center',
		VALIGN: 'center',
		FS_MAX: 330,
		BLUR: 0,
		MAX_CHARS: 30,
		...solid('#0000ff', '#00ff00'),
		CYCLE: { period: 1, bg: RED_BG, text: RED_TEXT },
		mobile: { W: 390, BOX_W: 390, FS_MAX: 120 },
	},
};

const custom = {};

const tables = () => [custom, WEB_THEMES, COLOR_THEMES];

const findTheme = name => tables().find(table => Object.hasOwn(table, name))?.[name];

function registerTheme(name, config = {}) {
	const { extends: parent, ...rest } = config;
	const base = parent ? resolveTheme(parent) : {};
	custom[name] = { ...base, ...rest };
	return custom[name];
}

function listThemes() {
	return [...new Set(tables().flatMap(table => Object.keys(table)))];
}

function resolveTheme(name) {
	const theme = findTheme(name);
	if (!theme) {
		throw prefixedError(PREFIX.BRAT, `unknown theme "${name}". Available: ${listThemes().join(', ')}`);
	}
	return theme;
}

const VIEWPORT_VALUES = Object.values(VIEWPORT);

function buildConfig(options) {
	const { theme = DEFAULT_THEME, viewport = DEFAULT_VIEWPORT, ...rest } = options;
	if (!VIEWPORT_VALUES.includes(viewport)) {
		throw prefixedError(PREFIX.BRAT, `unknown viewport "${viewport}". Available: ${VIEWPORT_VALUES.join(', ')}`);
	}

	const { mobile = {}, ...themeCfg } = resolveTheme(theme);
	const viewportCfg = viewport === VIEWPORT.MOBILE ? mobile : {};

	const aliased = {};
	const internal = {};
	for (const [key, value] of Object.entries(rest)) {
		if (value === undefined) continue;
		if (Object.hasOwn(ALIASES, key)) aliased[ALIASES[key]] = value;
		else if (Object.hasOwn(BASE, key)) internal[key] = value;
	}

	const cfg = { ...BASE, ...themeCfg, ...viewportCfg, ...aliased, ...internal };
	cfg.W = Math.max(cfg.W, cfg.BOX_W);
	cfg.H = Math.max(cfg.H, cfg.BOX_H);
	return cfg;
}

const fetchBuffer = url => new Promise((resolve, reject) => {
	const request = https__default.default.get(url, { headers: { 'User-Agent': HTTP_USER_AGENT } }, res => {
		if (res.statusCode >= HTTP_ERROR_STATUS) {
			res.resume();
			reject(new Error(`request failed with status ${res.statusCode}: ${url}`));
			return;
		}
		const chunks = [];
		res.on('error', reject);
		res.on('data', chunk => chunks.push(chunk));
		res.on('end', () => resolve(Buffer.concat(chunks)));
	});
	request.on('error', reject);
});

const URL_PATTERN = /^https?:\/\//i;
const log$2 = createLogger(PREFIX.BRAT);
const cache = new Map();

function loadSource(key, load) {
	if (!cache.has(key)) {
		cache.set(
			key,
			load().catch(err => {
				cache.delete(key);
				log$2.error(`image load failed: ${err.message}`);
				return null;
			})
		);
	}
	return cache.get(key);
}

function loadRef(ref) {
	if (typeof ref !== 'string') return loadSource(ref, () => canvas.loadImage(ref));

	if (URL_PATTERN.test(ref)) {
		return loadSource(ref, async () => canvas.loadImage(await fetchBuffer(ref)));
	}

	const path = findAsset(ref);
	if (!path) throw prefixedError(PREFIX.BRAT, `asset not found: ${ref}`);
	return loadSource(path, () => canvas.loadImage(path));
}

function loadBase64(key, data) {
	return loadSource(key, () => canvas.loadImage(Buffer.from(data, 'base64')));
}

const SPACE = ' ';
const BREAK_AFTER = new Set(['-', '‐', '–', '—']);
const WHITESPACE_PATTERN = /\s+/g;
const LEADING_SPACES_PATTERN = /^ +/;
const TRAILING_SPACES_PATTERN = / +$/;

const LAYOUT = Object.freeze({
	WRAP: 'wrap',
	DIAMOND: 'diamond',
});

const ALIGN = Object.freeze({
	LEFT: 'left',
	CENTER: 'center',
	JUSTIFY: 'justify',
});

const VALIGN = Object.freeze({
	TOP: 'top',
	CENTER: 'center',
});

const CASE = Object.freeze({
	NONE: 'none',
	UPPER: 'upper',
});

const REVEAL_MODE = Object.freeze({
	FADE: 'fade',
	RISE: 'rise',
});

const EMOJI_RATIO = 1.2;
const EMOJI_TOP_RATIO = 0.1;
const BASELINE_FALLBACK_RATIO = 0.85;
const BASELINE_PROBE = 'Hg';
const TEXT_BASELINE = 'alphabetic';
const REVEAL_EASE_POWER = 3;
const REVEAL_RISE_RATIO = 0.3;
const DIAMOND_SIZE_START = 1;
const MIN_ROW_SIZE = 1;

function measureSegs(ctx, segs, size, cfg) {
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

function spaceWidth(ctx, size, cfg) {
	ctx.font = fontString(size, cfg.FONT, cfg.FONT_WEIGHT, cfg.FALLBACK);
	return ctx.measureText(SPACE).width;
}

function lineWidth(ctx, line, size, cfg, spaceW) {
	return line.reduce((sum, token, i) => {
		const gap = i < line.length - 1 && token.space ? spaceW : 0;
		return sum + measureSegs(ctx, token.segs, size, cfg) + gap;
	}, 0);
}

function baselineOffset(ctx, size, lineHeight, cfg) {
	if (cfg.BASELINE_ADJ != null) return cfg.BASELINE_ADJ * size;

	ctx.font = fontString(size, cfg.FONT, cfg.FONT_WEIGHT, cfg.FALLBACK);
	const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = ctx.measureText(BASELINE_PROBE);

	if (typeof ascent === 'number' && typeof descent === 'number') {
		return (lineHeight - (ascent + descent)) / 2 + ascent;
	}
	return BASELINE_FALLBACK_RATIO * size;
}

const flushRun = (ctx, state, cfg, size) => {
	if (!state.run) return;
	ctx.font = fontString(size, state.style.family, cfg.FONT_WEIGHT, cfg.FALLBACK);
	ctx.fillStyle = state.style.color;
	ctx.fillText(state.run, state.cursor, state.y);
	state.cursor += ctx.measureText(state.run).width;
	state.run = '';
};

function drawSegs(ctx, segs, x, y, size, cfg, cache) {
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

function drawLine(ctx, line, x, y, size, cfg, spaceW, extra, cache, anim) {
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

function revealState(reveal, count, size) {
	if (!reveal || typeof reveal.progress !== 'number' || reveal.progress >= 1 || !count) return null;
	const p = 1 - Math.pow(1 - Math.max(0, reveal.progress), REVEAL_EASE_POWER);
	return {
		index: count - 1,
		alpha: p,
		dy: reveal.mode === REVEAL_MODE.RISE ? (1 - p) * size * REVEAL_RISE_RATIO : 0,
	};
}

async function drawImageFit(ctx, cfg, ref, maxH) {
	const img = await loadRef(ref);
	if (!img) return;

	const scale = Math.min(1, cfg.W / img.width, maxH / img.height);
	const w = img.width * scale;
	const h = img.height * scale;
	ctx.drawImage(img, (cfg.W - w) / 2, (cfg.H - h) / 2, w, h);
}

const toSpan = item => (typeof item === 'string' ? { text: item } : item);

function normalizeSpans(input, cfg) {
	const list = (Array.isArray(input) ? input : [input])
		.filter(item => item != null)
		.map(toSpan);

	const upper = cfg.CASE === CASE.UPPER;
	let spans = list
		.map(span => {
			const text = String(span.text ?? '').replace(WHITESPACE_PATTERN, SPACE);
			return {
				text: upper ? text.toUpperCase() : text,
				color: span.color ?? null,
				font: span.font ?? null,
			};
		})
		.filter(span => span.text.length > 0);

	if (!spans.length) return [];

	spans[0] = { ...spans[0], text: spans[0].text.replace(LEADING_SPACES_PATTERN, '') };
	const last = spans.length - 1;
	spans[last] = { ...spans[last], text: spans[last].text.replace(TRAILING_SPACES_PATTERN, '') };

	if (cfg.MAX_CHARS) {
		let left = cfg.MAX_CHARS;
		spans = spans.map(span => {
			const text = span.text.slice(0, left);
			left -= text.length;
			return { ...span, text };
		});
	}

	return spans.filter(span => span.text.length > 0);
}

const EMOJI_FALLBACK_BRANDS = Object.freeze([
	'apple',
	'google',
	'twitter',
	'facebook',
	'samsung',
	'microsoft',
]);

const EMOJI_IMAGE_FILES = Object.freeze({
	apple: 'emoji-apple-image.json',
	google: 'emoji-google-image.json',
	twitter: 'emoji-twitter-image.json',
	joypixels: 'emoji-joypixels-image.json',
	blob: 'emoji-blob-image.json',
});

const EMOJI_ASSET_DIR = path.join(PACKAGE_ROOT, 'assets', 'emoji');

const require$1 = module$1.createRequire((typeof document === 'undefined' ? require('u' + 'rl').pathToFileURL(__filename).href : (_documentCurrentScript && _documentCurrentScript.tagName.toUpperCase() === 'SCRIPT' && _documentCurrentScript.src || new URL('image.cjs', document.baseURI).href)));
const log$1 = createLogger(PREFIX.BRAT);

const loadEmojiDb = () => {
	try {
		const EmojiDb = require$1('emoji-db');
		return new EmojiDb({ useDefaultDb: true });
	} catch (err) {
		log$1.error(`emoji-db load failed: ${err.message}`);
		return null;
	}
};

const emojiDb = loadEmojiDb();

const log = createLogger(PREFIX.BRAT);
const customEmoji = new Map();

const loadImageMap = fileName => {
	const filePath = path.join(EMOJI_ASSET_DIR, fileName);
	if (!fs.existsSync(filePath)) {
		log.warn(`emoji image map not found: ${filePath}`);
		return {};
	}
	try {
		return JSON.parse(fs.readFileSync(filePath, 'utf8'));
	} catch (err) {
		log.warn(`emoji image map is invalid: ${filePath}: ${err.message}`);
		return {};
	}
};

const builtinImages = Object.fromEntries(
	Object.entries(EMOJI_IMAGE_FILES).map(([brand, fileName]) => [brand, loadImageMap(fileName)])
);

const builtinEmoji = (char, preferred) => {
	for (const brand of [preferred, ...EMOJI_FALLBACK_BRANDS.filter(b => b !== preferred)]) {
		const data = builtinImages[brand]?.[char];
		if (data) return { brand, data };
	}
	return null;
};

function registerEmoji(char, source) {
	customEmoji.set(char, source);
}

async function emojiImage(char, brand, custom) {
	const source = custom?.[char] ?? customEmoji.get(char);
	if (source) return loadRef(source);

	const found = builtinEmoji(char, brand);
	if (!found) return null;
	return loadBase64(`${found.brand}|${char}`, found.data);
}

function splitEmojiParts(text) {
	const found = emojiDb
		? emojiDb.searchFromText({ input: text, fixCodePoints: true }).sort((a, b) => a.offset - b.offset)
		: [];

	const parts = [];
	let cursor = 0;
	for (const e of found) {
		for (const ch of text.slice(cursor, e.offset)) parts.push({ type: 'text', value: ch });
		parts.push({ type: 'emoji', value: e.found });
		cursor = e.offset + e.length;
	}
	for (const ch of text.slice(cursor)) parts.push({ type: 'text', value: ch });
	return parts;
}

function wrap(ctx, tokens, maxW, size, cfg, spaceW) {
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

function diamondRows(tokens) {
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

function layoutTokens(ctx, tokens, cfg, size, maxW) {
	const spaceW = spaceWidth(ctx, size, cfg);
	const lines = cfg.LAYOUT === LAYOUT.DIAMOND
		? diamondRows(tokens)
		: wrap(ctx, tokens, maxW, size, cfg, spaceW);
	return { lines, spaceW };
}

function resolveRegion(cfg) {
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

function fitSize(ctx, tokens, cfg, region) {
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

function place(ctx, cfg, lines, size, spaceW, regionW, x0) {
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

const isSpacePart = part => part.type === 'text' && part.value === SPACE;

function buildTokens(spans, cfg) {
	const tokens = [];
	let segs = [];
	const breakHyphen = cfg.LAYOUT !== LAYOUT.DIAMOND;

	const endToken = (space, brk) => {
		if (segs.length) {
			tokens.push({ segs, space, brk, index: -1 });
			segs = [];
		} else if (tokens.length) {
			const last = tokens[tokens.length - 1];
			last.space = last.space || space;
			last.brk = last.brk || brk;
		}
	};

	for (const span of spans) {
		const family = span.font ?? cfg.FONT;
		const color = span.color ?? cfg.C_TEXT;
		const parts = splitEmojiParts(span.text);

		parts.forEach((part, i) => {
			if (isSpacePart(part)) {
				endToken(true, true);
				return;
			}
			if (part.type === 'emoji') {
				segs.push({ type: 'emoji', value: part.value, family, color });
				return;
			}

			segs.push({ type: 'text', value: part.value, family, color });

			const next = parts[i + 1];
			if (breakHyphen && BREAK_AFTER.has(part.value) && segs.length > 1 && next && !isSpacePart(next)) {
				endToken(false, true);
			}
		});
	}

	endToken(false, false);
	tokens.forEach((token, i) => {
		token.index = i;
	});
	return tokens;
}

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

async function drawText(ctx, cfg, spans, opts, log) {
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

const paint = async (input, options) => {
	const { debugMode = false, emojiStyle = DEFAULT_EMOJI_STYLE, emojis, reveal = null } = options;
	const log = createLogger(PREFIX.BRAT, debugMode);

	const cfg = buildConfig(options);
	registerFonts();

	const canvas$1 = canvas.createCanvas(cfg.W, cfg.H);
	const ctx = canvas$1.getContext('2d');
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';

	ctx.fillStyle = cfg.C_BG;
	ctx.fillRect(0, 0, cfg.W, cfg.H);

	if (cfg.ART) await drawImageFit(ctx, cfg, cfg.ART, cfg.ART_MAX_H);

	const spans = normalizeSpans(input, cfg);
	if (spans.length) await drawText(ctx, cfg, spans, { emojiStyle, emojis, reveal }, log);

	if (cfg.OVERLAY) await drawImageFit(ctx, cfg, cfg.OVERLAY, cfg.H);

	log.debug('render done');
	return { canvas: canvas$1, ctx, cfg };
};

async function bratGen(input, options = {}) {
	const { canvas } = await paint(input, options);
	return canvas.encode('png');
}

async function bratGenRaw(input, options = {}) {
	const { ctx, cfg } = await paint(input, options);
	const { data } = ctx.getImageData(0, 0, cfg.W, cfg.H);
	return {
		width: cfg.W,
		height: cfg.H,
		data: Buffer.from(data.buffer, data.byteOffset, data.byteLength),
	};
}

const promiseConcurrent = limit => {
	if (!Number.isInteger(limit) || limit < 1) {
		throw new RangeError('limit must be a positive integer');
	}

	return tasks => new Promise((resolve, reject) => {
		const results = new Array(tasks.length);

		if (tasks.length === 0) {
			resolve(results);
			return;
		}

		let started = 0;
		let finished = 0;
		const workers = Math.min(limit, tasks.length);

		const next = () => {
			const index = started++;
			Promise.resolve()
				.then(() => tasks[index]())
				.then(value => {
					results[index] = value;
					finished++;
					if (finished === tasks.length) resolve(results);
					else if (started < tasks.length) next();
				})
				.catch(reject);
		};

		for (let i = 0; i < workers; i++) next();
	});
};

exports.bratGen = bratGen;
exports.bratGenRaw = bratGenRaw;
exports.listThemes = listThemes;
exports.promiseConcurrent = promiseConcurrent;
exports.registerEmoji = registerEmoji;
exports.registerFont = registerFont;
exports.registerTheme = registerTheme;
//# sourceMappingURL=image.cjs.map
