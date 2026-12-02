import { PREFIX } from '../config/constants.js';
import { prefixedError } from '../utils/error.js';
import {
	DEFAULT_LYRIC,
	MIN_DURATION_SECONDS,
	MIN_REPEATS,
	MS_PER_SECOND,
	SECONDS_PER_MINUTE,
} from './constants.js';

const fail = message => {
	throw prefixedError(PREFIX.VID, message);
};

const isPositive = value => typeof value === 'number' && value > 0;

const fromTempo = (tempo, totalFrames) => {
	const valid = tempo.filter(isPositive);
	if (valid.length === 0) fail('lyric.tempo must contain positive numbers');
	return Array.from({ length: totalFrames }, (_, i) => valid[i] ?? valid[valid.length - 1]);
};

const fromTimestamps = (timestamps, totalFrames, lastInLayerIdx, lastFrameDuration, log) => {
	if (timestamps.length > totalFrames) {
		log.warn(`lyric.timestamps (${timestamps.length}) exceeds frame count (${totalFrames}), extra values ignored`);
	}
	for (let i = 1; i < totalFrames; i++) {
		if (timestamps[i] <= timestamps[i - 1]) {
			fail(`lyric.timestamps must be strictly ascending at index ${i}`);
		}
	}
	return Array.from({ length: totalFrames }, (_, i) =>
		lastInLayerIdx.has(i)
			? Math.max(MIN_DURATION_SECONDS, lastFrameDuration)
			: Math.max(MIN_DURATION_SECONDS, (timestamps[i + 1] - timestamps[i]) / MS_PER_SECOND)
	);
};

const fromBpm = (bpm, totalFrames, lastInLayerIdx, lastFrameDuration) => {
	if (bpm <= 0) fail('lyric.bpm must be positive');
	const beat = SECONDS_PER_MINUTE / bpm;
	return Array.from({ length: totalFrames }, (_, i) =>
		lastInLayerIdx.has(i) ? Math.max(MIN_DURATION_SECONDS, lastFrameDuration) : beat
	);
};

export function resolveDurations(totalFrames, lastInLayerIdx, lyric, log) {
	const {
		tempo,
		timestamps,
		bpm,
		frameDuration = DEFAULT_LYRIC.frameDuration,
		lastFrameDuration = DEFAULT_LYRIC.lastFrameDuration,
	} = lyric;

	if (!isPositive(frameDuration)) fail('lyric.frameDuration must be positive');
	if (!isPositive(lastFrameDuration)) fail('lyric.lastFrameDuration must be positive');

	if (Array.isArray(tempo) && tempo.length > 0) return fromTempo(tempo, totalFrames);
	if (Array.isArray(timestamps) && timestamps.length >= totalFrames) {
		return fromTimestamps(timestamps, totalFrames, lastInLayerIdx, lastFrameDuration, log);
	}
	if (typeof bpm === 'number') return fromBpm(bpm, totalFrames, lastInLayerIdx, lastFrameDuration);

	return Array.from({ length: totalFrames }, (_, i) =>
		lastInLayerIdx.has(i) ? lastFrameDuration : frameDuration
	);
}

export const computeRepeats = (durations, fps) =>
	durations.map(duration => Math.max(MIN_REPEATS, Math.round(duration * fps)));
