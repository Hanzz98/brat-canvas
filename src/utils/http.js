import https from 'https';
import { HTTP_ERROR_STATUS, HTTP_USER_AGENT } from '../config/constants.js';

export const fetchBuffer = url => new Promise((resolve, reject) => {
	const request = https.get(url, { headers: { 'User-Agent': HTTP_USER_AGENT } }, res => {
		if (res.statusCode >= HTTP_ERROR_STATUS) {
			res.resume();
			reject(new Error(`request failed with status ${res.statusCode}: ${url}`));
			return;
		}
		const chunks = [];
		res.on('error', reject);
		res.on('data', chunk => chunks.push(chunk));
		res.on('end', () => resolve(Buffer.concat(chunks)));
	});
	request.on('error', reject);
});
