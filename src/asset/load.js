import { loadImage } from '@napi-rs/canvas';
import { PREFIX } from '../config/constants.js';
import { prefixedError } from '../utils/error.js';
import { fetchBuffer } from '../utils/http.js';
import { createLogger } from '../utils/logger.js';
import { findAsset } from './resolve.js';

const URL_PATTERN = /^https?:\/\//i;
const log = createLogger(PREFIX.BRAT);
const cache = new Map();

export function loadSource(key, load) {
	if (!cache.has(key)) {
		cache.set(
			key,
			load().catch(err => {
				cache.delete(key);
				log.error(`image load failed: ${err.message}`);
				return null;
			})
		);
	}
	return cache.get(key);
}

export function loadRef(ref) {
	if (typeof ref !== 'string') return loadSource(ref, () => loadImage(ref));

	if (URL_PATTERN.test(ref)) {
		return loadSource(ref, async () => loadImage(await fetchBuffer(ref)));
	}

	const path = findAsset(ref);
	if (!path) throw prefixedError(PREFIX.BRAT, `asset not found: ${ref}`);
	return loadSource(path, () => loadImage(path));
}

export function loadBase64(key, data) {
	return loadSource(key, () => loadImage(Buffer.from(data, 'base64')));
}
