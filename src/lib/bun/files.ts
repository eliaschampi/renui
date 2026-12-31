import { join } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { unchanged } from './page';

/** What a browser may keep for good: the name changes with what is inside. */
const FOR_GOOD = 'public, max-age=31536000, immutable';
const isText = (type: string): boolean =>
	/^text\/|javascript|json|svg|xml/.test(type);

interface Copy {
	way: 'br' | 'gzip' | 'identity';
	body: Uint8Array<ArrayBuffer>;
	headers: Record<string, string>;
}

/** Equal weights follow server order. Implicit identity is the fallback. */
function negotiate(copies: Copy[], accept: string | null): Copy | undefined {
	if (!accept) return copies.at(-1);
	const items = accept
		.toLowerCase()
		.trim()
		.split(/\s*,\s*/);
	if (!/[;*]/.test(accept))
		return copies.find(({ way }) => way === 'identity' || items.includes(way));
	const weights = new Map<string, number>();
	for (const item of items) {
		const [name, weight] = item.split(/\s*;\s*q\s*=\s*/);
		weights.set(name, weight === undefined ? 1 : Number(weight));
	}
	const wildcard = weights.get('*');
	let best: Copy | undefined;
	let highest = 0;
	for (const copy of copies) {
		const weight =
			weights.get(copy.way) ?? (copy.way === 'identity' ? undefined : wildcard);
		if (weight !== undefined && weight > highest && weight <= 1) {
			highest = weight;
			best = copy;
		}
	}
	if (best || weights.has('identity') || wildcard === 0) return best;
	return copies.at(-1);
}

export interface FilesOptions {
	/** Where they are asked for @default '/_ren/', the files of a build */
	base?: string;
	/** @default for good, which suits those of a build */
	cache?: string;
}

/**
 * Routes of `Bun.serve` for every file of a folder, read and compressed once:
 * no request waits for the disk, and what is not there has no route.
 */
export async function files(
	folder: string,
	{ base = '/_ren/', cache = FOR_GOOD }: FilesOptions = {}
): Promise<Record<string, (request: Request) => Response>> {
	const names = await Array.fromAsync(new Bun.Glob('**/*').scan(folder));
	const routes = names.map(async (name) => {
		if (/[:*]/.test(name))
			throw new Error(`A route reads "${name}" as a pattern: rename the file`);
		const file = Bun.file(join(folder, name));
		const plain = await file.bytes();
		const tag = Bun.hash(plain).toString(36);
		const variant = (way: Copy['way'], body: Copy['body']): Copy => {
			const headers: Record<string, string> = {
				'cache-control': cache,
				'content-type': file.type,
				vary: 'accept-encoding',
				etag: way === 'identity' ? `"${tag}"` : `"${tag}-${way}"`
			};
			if (way !== 'identity') headers['content-encoding'] = way;
			return { way, body, headers };
		};
		const copies = [variant('identity', plain)];
		if (isText(file.type))
			copies.unshift(
				variant('br', new Uint8Array(brotliCompressSync(plain))),
				variant('gzip', Bun.gzipSync(plain, { level: 9 }))
			);
		const answer = (request: Request): Response => {
			if (!/^(GET|HEAD)$/.test(request.method))
				return new Response(null, {
					status: 405,
					headers: { allow: 'GET, HEAD' }
				});
			const copy = negotiate(copies, request.headers.get('accept-encoding'));
			if (!copy)
				return new Response(null, {
					status: 406,
					headers: { vary: 'accept-encoding' }
				});
			const { body, headers } = copy;
			return unchanged(request, headers.etag)
				? new Response(null, { status: 304, headers })
				: new Response(body, { headers });
		};
		return [encodeURI(base + name), answer] as const;
	});
	return Object.fromEntries(await Promise.all(routes));
}
