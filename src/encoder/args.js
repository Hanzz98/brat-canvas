import { PREFIX } from '../config/constants.js';
import { prefixedError } from '../utils/error.js';
import {
	AUTO_HEIGHT,
	BASE_ARGS,
	CODEC,
	CODEC_DEFAULTS,
	COLOR_MATRIX,
	CONTAINER,
	DEFAULT_AUDIO,
	DEFAULT_CODEC,
	DEFAULT_PIXEL_FORMAT,
	EVEN_HEIGHT,
	EVEN_WIDTH,
	GIF,
	MP4_MOVFLAGS,
	RAW_INPUT,
	VP9_UNCONSTRAINED_BITRATE,
} from './constants.js';

const fail = message => {
	throw prefixedError(PREFIX.VID, message);
};

const scaleFilter = (maxWidth, matrix, flags) => {
	const width = maxWidth ? `'trunc(min(${maxWidth},iw)/2)*2'` : EVEN_WIDTH;
	const height = maxWidth ? AUTO_HEIGHT : EVEN_HEIGHT;
	const opts = [];
	if (flags) opts.push(`flags=${flags}`);
	if (matrix) opts.push(`out_color_matrix=${matrix}`);
	return [`scale=${width}:${height}`, ...opts].join(':');
};

const gifFilterGraph = (fps, maxWidth) =>
	[
		`fps=${fps},${scaleFilter(maxWidth, null, GIF.SCALE_FLAGS)},split[s0][s1]`,
		`[s0]palettegen=max_colors=${GIF.MAX_COLORS}[p]`,
		`[s1][p]paletteuse=dither=${GIF.DITHER}`,
	].join(';');

export function buildArgs({ width, height, fps, container, encoding = {}, audio, maxWidth, outPath }) {
	if (container === CONTAINER.GIF && audio) {
		fail('gif does not support audio, use mp4 or webm');
	}
	if (container === CONTAINER.GIF && encoding.codec && encoding.codec !== CODEC.GIF) {
		fail(`gif only supports the "${CODEC.GIF}" codec`);
	}

	const args = [
		...BASE_ARGS,
		'-f', RAW_INPUT.FORMAT,
		'-pix_fmt', RAW_INPUT.PIXEL_FORMAT,
		'-s', `${width}x${height}`,
		'-r', String(fps),
		'-i', RAW_INPUT.PIPE,
	];

	if (audio) {
		if (audio.start) args.push('-ss', String(audio.start));
		if (audio.duration) args.push('-t', String(audio.duration));
		args.push('-i', audio.path);
	}

	if (container === CONTAINER.GIF) {
		args.push(
			'-filter_complex', gifFilterGraph(fps, maxWidth),
			'-loop', GIF.LOOP,
			outPath
		);
		return args;
	}

	const codec = encoding.codec ?? DEFAULT_CODEC[container];
	const defaults = CODEC_DEFAULTS[codec] ?? {};
	const preset = encoding.preset ?? defaults.preset;
	const crf = encoding.crf ?? defaults.crf;
	const matrix = encoding.colorMatrix ?? COLOR_MATRIX;

	args.push('-vf', scaleFilter(maxWidth, matrix), '-c:v', codec);
	if (preset) args.push('-preset', String(preset));
	if (crf != null) args.push('-crf', String(crf));
	if (encoding.bitrate) args.push('-b:v', String(encoding.bitrate));
	else if (codec === CODEC.VP9 && crf != null) args.push('-b:v', VP9_UNCONSTRAINED_BITRATE);
	args.push('-pix_fmt', encoding.pixelFormat ?? DEFAULT_PIXEL_FORMAT);
	if (matrix === COLOR_MATRIX) {
		args.push('-color_primaries', COLOR_MATRIX, '-color_trc', COLOR_MATRIX, '-colorspace', COLOR_MATRIX);
	}
	if (container === CONTAINER.MP4) args.push('-movflags', MP4_MOVFLAGS);

	if (audio) {
		args.push(
			'-map', '0:v:0',
			'-map', '1:a:0',
			'-c:a', encoding.audioCodec ?? DEFAULT_AUDIO[container],
			'-shortest'
		);
		if (encoding.audioBitrate) args.push('-b:a', String(encoding.audioBitrate));
	}

	if (Array.isArray(encoding.extraArgs)) args.push(...encoding.extraArgs.map(String));
	args.push(outPath);
	return args;
}