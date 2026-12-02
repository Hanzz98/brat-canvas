export const createLogger = (prefix, debugMode = false) => ({
	debug: (...args) => {
		if (debugMode) console.log(prefix, ...args);
	},
	info: (...args) => console.log(prefix, ...args),
	warn: (...args) => console.warn(prefix, ...args),
	error: (...args) => console.error(prefix, ...args),
});
