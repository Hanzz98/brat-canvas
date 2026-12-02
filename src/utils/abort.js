import { prefixedError } from './error.js';

export const assertNotAborted = (signal, prefix) => {
	if (signal?.aborted) throw prefixedError(prefix, 'operation aborted');
};
