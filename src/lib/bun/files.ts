import { join } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { unchanged } from './page';

/** What a browser may keep for good: the name changes with what is inside. */
const FOR_GOOD = 'public, max-age=31536000, immutable';
const isText = (type: string): boolean =>
	/^text\/|javascript|json|svg|xml/.test(type);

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
		const file = Bun.file(join(folder, name));
		const plain = await file.bytes();
		const headers = {
			'cache-control': cache,
			'content-type': file.type,
			etag: `"${Bun.hash(plain).toString(36)}"`
		};
		const packed = isText(file.type) && {
			br: brotliCompressSync(plain),
			gzip: Bun.gzipSync(plain, { level: 9 })
		};
		const answer = (request: Request): Response => {
			if (unchanged(request, headers.etag))
				return new Response(null, { status: 304, headers });
			if (!packed) return new Response(plain, { headers });
			const takes = request.headers.get('accept-encoding') ?? '';
			const way = (['br', 'gzip'] as const).find((it) => takes.includes(it));
			return new Response(way ? packed[way] : plain, {
				headers: {
					...headers,
					vary: 'accept-encoding',
					...(way && { 'content-encoding': way })
				}
			});
		};
		return [base + name, answer] as const;
	});
	return Object.fromEntries(await Promise.all(routes));
}
