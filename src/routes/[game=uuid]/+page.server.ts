import { randomUUID } from 'node:crypto';
import { marked } from 'marked';
import story from '../../../content/game/index.md?raw';

export const entries = () => [{ game: randomUUID() }];

export const load = () => ({
  chapters: story.split(/^---$/m).map((chapter) => marked.parseInline(chapter.trim(), { async: false })),
});
