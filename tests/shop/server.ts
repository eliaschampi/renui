// The shop as an app would serve it: `bun server.js`, with PORT, tells its port.
import { files, page } from '@renui/svelte/bun';
import About from './About.svelte';
import { products } from './products';
import Shop from './Shop.svelte';

const asked = (request: Request) =>
	new URL(request.url).searchParams.get('name');

const { port } = Bun.serve({
	port: Bun.env.PORT ?? 0,
	routes: {
		'/': page(Shop, (request) => {
			const [first, ...rest] = products;
			const name = asked(request) ?? first.name;
			return { products: [{ ...first, name }, ...rest] };
		}),
		'/edition': page(About, () => ({ name: 'Us' }), {
			lang: 'es',
			headers: { ETag: '"edition-1"' }
		}),
		'/about': page(
			About,
			(request) => {
				const name = asked(request) ?? 'Us';
				return name === 'gone'
					? new Response('Gone', { status: 410 })
					: { name };
			},
			{ lang: 'es', headers: { 'cache-control': 'public, max-age=60' } }
		),
		'/photos/:file': () =>
			new Response('<svg xmlns="http://www.w3.org/2000/svg"/>', {
				headers: { 'content-type': 'image/svg+xml' }
			}),
		...(await files(`${import.meta.dir}/_ren`))
	}
});
console.log(port);
