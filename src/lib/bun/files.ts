import { join } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { unchanged } from './page';

/** What a browser may keep for good: the name changes with what is inside. */
const FOR_GOOD = 'public, max-age=31536000, immutable';
const isText = (type: string): boolean =>
	/^text\/|javascript|json|svg|xml/.test(type);

const accepted = ({ headers }: Request): string =>
	(headers.get('accept-encoding') ?? '').toLowerCase();
/** Whether whoever asks takes what is packed this way. */
const takes = (request: Request, way: string): boolean =>
	accepted(request)
		.split(',')
		.some((it) => {
			const [name, ...rest] = it.trim().split(/\s*;\s*/);
			return name === way && !rest.some((rule) => /^q=0(\.0*)?$/.test(rule));
		});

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
		const copies: { way?: string; body: Uint8Array<ArrayBuffer> }[] = [
			{ body: plain }
		];
		const headers: Record<string, string> = {
			'cache-control': cache,
			'content-type': file.type
		};
		if (isText(file.type)) {
			headers.vary = 'accept-encoding';
			copies.unshift(
				{ way: 'br', body: new Uint8Array(brotliCompressSync(plain)) },
				{ way: 'gzip', body: Bun.gzipSync(plain, { level: 9 }) }
			);
		}
		const answer = (request: Request): Response => {
			if (!/^(GET|HEAD)$/.test(request.method))
				return new Response(null, {
					status: 405,
					headers: { allow: 'GET, HEAD' }
				});
			const { way, body } = copies.find(
				(copy) => !copy.way || takes(request, copy.way)
			)!;
			// Each way of packing it is another answer, so it has a tag of its own.
			const etag = `"${tag}${way ? `-${way}` : ''}"`;
			if (unchanged(request, etag))
				return new Response(null, {
					status: 304,
					headers: { ...headers, etag }
				});
			return new Response(body, {
				headers: { ...headers, etag, ...(way && { 'content-encoding': way }) }
			});
		};
		return [encodeURI(base + name), answer] as const;
	});
	return Object.fromEntries(await Promise.all(routes));
}
