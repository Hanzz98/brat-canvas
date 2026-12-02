import { mkdtemp, readFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { sampleStops } from '../animation/color.js';
import { bratGenRaw } from '../brat/index.js';
import { PREFIX } from '../config/constants.js';
import { startEncoder } from '../encoder/index.js';
import { assertNotAborted } from '../utils/abort.js';
import { prefixedError } from '../utils/error.js';
import { createLogger } from '../utils/logger.js';
import { resolveTheme } from '../theme/registry.js';
import { resolveAudio } from './audio.js';
import { DEFAULT_CYCLE_PERIOD, OUTPUT_BASENAME, TEMP_DIR_PREFIX } from './constants.js';
import { buildFrames, frameText, splitIntoLayers, textLength } from './frames.js';
import { parseOptions } from './options.js';
import { computeRepeats, resolveDurations } from './timing.js';
import { tokenize, tokenizeInput } from './tokenize.js';

export { tokenize };

export async function bratVid(input, options = {}) {
	const opts = parseOptions(options);
	const log = createLogger(PREFIX.VID, opts.debugMode);
	assertNotAborted(opts.signal, PREFIX.VID);

	const themeCfg = resolveTheme(opts.theme);
	const cycle = opts.cycle !== undefined ? opts.cycle : themeCfg.CYCLE ?? null;
	const audioSpec = resolveAudio(opts.audio);
	const frameOptions = { theme: opts.theme, viewport: opts.viewport, ...opts.brat };

	const tokens = tokenizeInput(input);
	if (!tokens.length) throw prefixedError(PREFIX.VID, 'no tokens found in text');

	const { maxWordPerLayer = Infinity } = opts.lyric;
	const layers = splitIntoLayers(tokens, maxWordPerLayer);
	const { frames, lastInLayerIdx } = buildFrames(layers);
	log.debug(`tokens: ${tokens.length}, layers: ${layers.length}, frames: ${frames.length}`);

	if (themeCfg.MAX_CHARS && frames.some(frame => textLength(frame.spans) > themeCfg.MAX_CHARS)) {
		log.warn(`theme "${opts.theme}" allows ${themeCfg.MAX_CHARS} characters, longer frames will be truncated`);
	}

	const durations = resolveDurations(frames.length, lastInLayerIdx, opts.lyric, log);
	const repeats = computeRepeats(durations, opts.fps);

	const colorsAt = t => {
		if (!cycle) return {};
		const period = cycle.period ?? DEFAULT_CYCLE_PERIOD;
		const colors = {};
		if (cycle.bg) colors.C_BG = sampleStops(cycle.bg, t, period);
		if (cycle.text) colors.C_TEXT = sampleStops(cycle.text, t, period);
		return colors;
	};

	const tmpDir = await mkdtemp(join(tmpdir(), TEMP_DIR_PREFIX));
	const outPath = join(tmpDir, `${OUTPUT_BASENAME}.${opts.outputFormat}`);
	let encoder = null;

	try {
		let outIndex = 0;

		for (let i = 0; i < frames.length; i++) {
			let cached = null;
			const text = frameText(frames[i].spans);

			for (let k = 0; k < repeats[i]; k++) {
				assertNotAborted(opts.signal, PREFIX.VID);

				const revealNow = k < opts.revealFrames
					? { progress: (k + 1) / opts.revealFrames, mode: opts.revealMode }
					: null;
				const colors = colorsAt(outIndex / opts.fps);

				if (!cached || revealNow || Object.keys(colors).length > 0) {
					cached = await bratGenRaw(frames[i].spans, { ...frameOptions, ...colors, reveal: revealNow });
				}

				encoder ??= startEncoder({
					width: cached.width,
					height: cached.height,
					fps: opts.fps,
					container: opts.outputFormat,
					encoding: opts.encoding,
					audio: audioSpec,
					maxWidth: opts.maxWidth,
					outPath,
					signal: opts.signal,
				});

				await encoder.write(cached.data);
				outIndex++;
			}

			log.debug(`frame ${i + 1}/${frames.length} → "${text}" x${repeats[i]}`);
			opts.onProgress?.({ current: i + 1, total: frames.length, text });
		}

		assertNotAborted(opts.signal, PREFIX.VID);
		await encoder.finish();
		log.debug(`encode done → ${outPath}`);

		return await readFile(outPath);
	} catch (err) {
		encoder?.abort();
		throw err;
	} finally {
		await rm(tmpDir, { recursive: true, force: true }).catch(err =>
			log.warn(`failed to clean up ${tmpDir}: ${err.message}`)
		);
	}
}
