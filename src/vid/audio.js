import { findAsset } from '../asset/resolve.js';
import { PREFIX } from '../config/constants.js';
import { prefixedError } from '../utils/error.js';

export function resolveAudio(audio) {
	if (!audio) return null;
	const path = findAsset(audio.path);
	if (!path) throw prefixedError(PREFIX.VID, `audio not found: ${audio.path}`);
	return { path, start: audio.start ?? 0, duration: audio.duration ?? null };
}
