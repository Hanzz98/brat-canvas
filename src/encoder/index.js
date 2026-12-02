import { spawn } from 'child_process';
import { once } from 'events';
import { PREFIX } from '../config/constants.js';
import { prefixedError } from '../utils/error.js';
import { buildArgs } from './args.js';
import { FFMPEG_BIN, FFMPEG_HINT, STDERR_LIMIT, TERMINATE_SIGNAL } from './constants.js';

export function startEncoder({ signal, ...options }) {
	const args = buildArgs(options);
	const proc = spawn(FFMPEG_BIN, args, { stdio: ['pipe', 'ignore', 'pipe'] });

	let stderr = '';
	proc.stderr.on('data', chunk => {
		if (stderr.length < STDERR_LIMIT) stderr += chunk;
	});
	proc.stdin.on('error', () => {});

	const done = new Promise((resolve, reject) => {
		proc.on('error', err => {
			reject(prefixedError(PREFIX.VID, `failed to run ffmpeg: ${err.message}. ${FFMPEG_HINT}`));
		});
		proc.on('close', code => {
			if (code === 0) resolve();
			else reject(prefixedError(PREFIX.VID, `ffmpeg exited with code ${code}: ${stderr.trim()}`));
		});
	});
	done.catch(() => {});

	const abort = () => {
		if (!proc.killed) proc.kill(TERMINATE_SIGNAL);
		proc.stdin.destroy();
	};
	if (signal) {
		if (signal.aborted) abort();
		else signal.addEventListener('abort', abort, { once: true });
	}

	return {
		async write(buf) {
			if (!proc.stdin.write(buf)) {
				await Promise.race([once(proc.stdin, 'drain').catch(() => {}), done]);
			}
		},
		finish() {
			proc.stdin.end();
			return done;
		},
		abort,
	};
}