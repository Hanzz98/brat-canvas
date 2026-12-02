export const FFMPEG_BIN = 'ffmpeg';

export const FFMPEG_HINT =
	'Make sure ffmpeg is installed and available in PATH. Termux: pkg install ffmpeg. Windows: add the ffmpeg\\bin folder to PATH.';

export const BASE_ARGS = Object.freeze(['-y', '-nostdin', '-loglevel', 'error']);

export const RAW_INPUT = Object.freeze({
	FORMAT: 'rawvideo',
	PIXEL_FORMAT: 'rgba',
	PIPE: 'pipe:0',
});

export const STDERR_LIMIT = 4096;
export const TERMINATE_SIGNAL = 'SIGTERM';

export const CONTAINER = Object.freeze({
	MP4: 'mp4',
	WEBM: 'webm',
	GIF: 'gif',
});

export const CODEC = Object.freeze({
	H264: 'libx264',
	H265: 'libx265',
	VP9: 'libvpx-vp9',
	GIF: 'gif',
});

export const AUDIO_CODEC = Object.freeze({
	AAC: 'aac',
	OPUS: 'libopus',
});

export const DEFAULT_CODEC = Object.freeze({
	[CONTAINER.MP4]: CODEC.H264,
	[CONTAINER.WEBM]: CODEC.VP9,
});

export const DEFAULT_AUDIO = Object.freeze({
	[CONTAINER.MP4]: AUDIO_CODEC.AAC,
	[CONTAINER.WEBM]: AUDIO_CODEC.OPUS,
});

export const CODEC_DEFAULTS = Object.freeze({
	[CODEC.H264]: Object.freeze({ preset: 'veryfast', crf: 18 }),
	[CODEC.H265]: Object.freeze({ preset: 'veryfast', crf: 26 }),
	[CODEC.VP9]: Object.freeze({ crf: 32 }),
});

export const GIF = Object.freeze({
	MAX_COLORS: 64,
	DITHER: 'bayer',
	SCALE_FLAGS: 'lanczos',
	LOOP: '0',
});

export const COLOR_MATRIX = 'bt709';
export const DEFAULT_PIXEL_FORMAT = 'yuv420p';
export const MP4_MOVFLAGS = '+faststart';
export const VP9_UNCONSTRAINED_BITRATE = '0';
export const EVEN_WIDTH = 'trunc(iw/2)*2';
export const EVEN_HEIGHT = 'trunc(ih/2)*2';
export const AUTO_HEIGHT = '-2';
