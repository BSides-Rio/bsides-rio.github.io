import { defineParams } from '@sveltejs/kit/params';

export function match(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
}
export const params = defineParams({ uuid: (value) => (match(value) ? value : undefined) });
