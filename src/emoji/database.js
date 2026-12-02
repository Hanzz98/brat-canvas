import { createRequire } from 'module';
import { PREFIX } from '../config/constants.js';
import { createLogger } from '../utils/logger.js';

const require = createRequire(import.meta.url);
const log = createLogger(PREFIX.BRAT);

const loadEmojiDb = () => {
	try {
		const EmojiDb = require('emoji-db');
		return new EmojiDb({ useDefaultDb: true });
	} catch (err) {
		log.error(`emoji-db load failed: ${err.message}`);
		return null;
	}
};

export const emojiDb = loadEmojiDb();
