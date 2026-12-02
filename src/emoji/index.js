import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { loadBase64, loadRef } from '../asset/load.js';
import { PREFIX } from '../config/constants.js';
import { createLogger } from '../utils/logger.js';
import { EMOJI_ASSET_DIR, EMOJI_FALLBACK_BRANDS, EMOJI_IMAGE_FILES } from './brands.js';
import { emojiDb } from './database.js';

const log = createLogger(PREFIX.BRAT);
const customEmoji = new Map();

const loadImageMap = fileName => {
	const filePath = join(EMOJI_ASSET_DIR, fileName);
	if (!existsSync(filePath)) {
		log.warn(`emoji image map not found: ${filePath}`);
		return {};
	}
	try {
		return JSON.parse(readFileSync(filePath, 'utf8'));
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

export function registerEmoji(char, source) {
	customEmoji.set(char, source);
}

export async function emojiImage(char, brand, custom) {
	const source = custom?.[char] ?? customEmoji.get(char);
	if (source) return loadRef(source);

	const found = builtinEmoji(char, brand);
	if (!found) return null;
	return loadBase64(`${found.brand}|${char}`, found.data);
}

export function splitEmojiParts(text) {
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
