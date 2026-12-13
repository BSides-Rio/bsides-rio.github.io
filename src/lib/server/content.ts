import { marked } from 'marked';
import { parse } from 'yaml';

type Metadata = {
  title: string;
  permalink: string;
  links?: { label: string; url: string }[];
};

export function readPage<T extends object>(source: string) {
  const match = /^---\r?\n([\s\S]*?)^---\r?\n/m.exec(source);
  if (!match || match.index !== 0) throw new Error('Expected YAML front matter');
  const metadata: T & Metadata = parse(match[1]);
  if (!metadata.title || !metadata.permalink?.startsWith('/')) {
    throw new Error('Each page requires a title and a permalink starting with /');
  }
  const body = source.slice(match[0].length);
  return { ...metadata, html: marked.parse(body, { async: false }) };
}
