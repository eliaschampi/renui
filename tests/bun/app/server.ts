import { files, page } from '@renui/svelte/bun';
import Page from './Page.svelte';

/** What an island cannot take: JSON would give the browser something else. */
const ODD: Record<string, unknown> = {
	set: new Set(['x']),
	date: new Date(0),
	nested: { list: [{ go() {} }] }
};

const { port } = Bun.serve({
	port: 0,
	development: false,
	error: ({ message }) => new Response(message, { status: 500 }),
	routes: {
		'/': page(
			Page,
			(request) => {
				const { searchParams } = new URL(request.url);
				return {
					who: searchParams.get('who') ?? 'nobody',
					data: ODD[searchParams.get('odd') ?? '']
				};
			},
			{ lang: 'es"><b>', headers: { 'Content-Type': 'text/html' } }
		),
		...(await files(`${import.meta.dir}/_ren`))
	}
});
console.log(port);
