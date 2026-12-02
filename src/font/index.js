import { GlobalFonts } from '@napi-rs/canvas';
import { PREFIX } from '../config/constants.js';
import { findAsset } from '../asset/resolve.js';
import { prefixedError } from '../utils/error.js';
import { createLogger } from '../utils/logger.js';
import { DEFAULT_FONT_FILES } from './constants.js';

const log = createLogger(PREFIX.BRAT);
let initialized = false;

export function registerFont(family, file) {
	const path = findAsset(file);
	if (!path) throw prefixedError(PREFIX.BRAT, `font not found: ${file}`);
	GlobalFonts.registerFromPath(path, family);
	return family;
}

export function registerFonts() {
	if (initialized) return;
	initialized = true;

	for (const [family, file] of Object.entries(DEFAULT_FONT_FILES)) {
		try {
			registerFont(family, file);
			log.info(`font loaded: ${family}`);
		} catch (err) {
			log.warn(`failed to load font "${family}": ${err.message}`);
		}
	}
}

export function fontString(size, family, weight, fallback) {
	const name = GlobalFonts.has(family) ? `"${family}", ${fallback}` : fallback;
	return `${weight} ${size}px ${name}`;
}
