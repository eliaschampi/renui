// Everything a page of `@renui/svelte/bun` can draw, on a server of its own.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from '../../src/lib/bun/build';
import { PAGES } from '../gallery/pages.mjs';

const lib = resolve(import.meta.dir, '../../src/lib');

/** Builds what `entry` serves and runs it: its address, and how to stop it. */
async function serve(entry, outdir, own) {
	await build({ entry, outdir, own });
	const server = Bun.spawn(['bun', join(outdir, 'server.js')], {
		env: { ...process.env, NODE_ENV: 'production' },
		stdout: 'pipe'
	});
	const { value } = await server.stdout.getReader().read();
	const port = new TextDecoder().decode(value).trim();
	return { url: `http://127.0.0.1:${port}`, stop: () => server.kill() };
}

/** The gallery, each page at its name; `work` is a folder to write in. */
export function serveGallery(work) {
	const from = join(work, 'gallery');
	mkdirSync(from);
	const pages = PAGES.filter(({ client }) => !client);
	for (const { name, path } of pages)
		writeFileSync(
			join(from, `${name}.svelte`),
			`<script lang="ts">
	import ${JSON.stringify(join(lib, 'styles/index.css'))};
	import ColorScheme from ${JSON.stringify(join(lib, 'color-scheme/ColorSchemeScript.svelte'))};
	import Page from ${JSON.stringify(path)};
</script>
<ColorScheme />
<div id="app"><Page /></div>`
		);
	const entry = join(from, 'server.ts');
	writeFileSync(
		entry,
		`import { page } from ${JSON.stringify(join(lib, 'bun/index.ts'))};
${pages.map(({ name }) => `import ${name} from './${name}.svelte';`).join('\n')}
const { port } = Bun.serve({ port: 0, routes: {
	'/_ren/:file': ({ params }) => new Response(Bun.file(\`\${import.meta.dir}/_ren/\${params.file}\`)),
	${pages.map(({ name }) => `'/${name}': page(${name}, () => ({}))`).join(',\n\t')}
} });
console.log(port);`
	);
	return serve(entry, join(work, 'gallery-out'), (path) =>
		path.startsWith(from)
	);
}

/** The shop of tests/shop. */
export const serveShop = (work) =>
	serve(
		resolve(import.meta.dir, '../shop/server.ts'),
		join(work, 'shop-out'),
		(path) => path.includes('/tests/shop/')
	);
