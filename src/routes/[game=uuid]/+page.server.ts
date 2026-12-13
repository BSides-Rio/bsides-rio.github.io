import { randomUUID } from 'node:crypto';
import { marked } from 'marked';
import intro from '../../../content/game/index.md?raw';

export const entries = () => [{ game: randomUUID() }];

export const load = () => ({ html: marked.parse(intro, { async: false }) });
