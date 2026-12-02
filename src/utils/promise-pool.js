export const promiseConcurrent = limit => {
	if (!Number.isInteger(limit) || limit < 1) {
		throw new RangeError('limit must be a positive integer');
	}

	return tasks => new Promise((resolve, reject) => {
		const results = new Array(tasks.length);

		if (tasks.length === 0) {
			resolve(results);
			return;
		}

		let started = 0;
		let finished = 0;
		const workers = Math.min(limit, tasks.length);

		const next = () => {
			const index = started++;
			Promise.resolve()
				.then(() => tasks[index]())
				.then(value => {
					results[index] = value;
					finished++;
					if (finished === tasks.length) resolve(results);
					else if (started < tasks.length) next();
				})
				.catch(reject);
		};

		for (let i = 0; i < workers; i++) next();
	});
};
