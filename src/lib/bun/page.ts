import type { Component } from 'svelte';
import { type Draw, draw } from './runtime';

/** What a build leaves on a component that a route draws. */
export interface Drawable extends Draw<never> {
	/** The address of its stylesheet */
	styles?: string;
}

export interface PageOptions {
	/** @default 200 */
	status?: number;
	/** The language of the document @default 'en' */
	lang?: string;
	headers?: Record<string, string>;
}

type Answer<P> = P | Response;
/** Reads what a page shows, or answers the request itself. */
export type Loader<P, R extends Request = Request> = (
	request: R
) => Answer<P> | Promise<Answer<P>>;

const asDrawable = (component: unknown) => component as Drawable;

/** The document of a page, whole. */
export function drawDocument<P extends object>(
	component: Component<P>,
	props: P,
	lang = 'en'
): string {
	const { head, body, scripts } = draw(component as unknown as Draw<P>, props);
	const { styles } = asDrawable(component);
	let links = styles ? `<link rel="stylesheet" href="${styles}">` : '';
	for (const src of scripts)
		links += `<script type="module" src="${src}"></script>`;
	return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${links}${head}</head><body>${body}</body></html>`;
}

const encoder = new TextEncoder();

/** Whether whoever asks has this already. */
export const unchanged = (request: Request, etag: string): boolean =>
	(request.headers.get('if-none-match') ?? '')
		.split(',')
		.some((known) => known.trim() === etag);

/** Draws a page as the answer to a request, or says it has not changed. */
export function respond<P extends object>(
	request: Request,
	component: Component<P>,
	props: P,
	{ status = 200, lang, headers }: PageOptions = {}
): Response {
	// In bytes once, for the hash and for the answer.
	const html = encoder.encode(drawDocument(component, props, lang));
	const etag = `W/"${Bun.hash(html).toString(36)}"`;
	const all = { ...headers, etag };
	if (status === 200 && unchanged(request, etag))
		return new Response(null, { status: 304, headers: all });
	return new Response(html, {
		status,
		headers: { ...all, 'content-type': 'text/html; charset=utf-8' }
	});
}

/** A route of `Bun.serve` that draws `component` with what `load` reads. */
export function page<P extends object, R extends Request = Request>(
	component: Component<P>,
	load: Loader<P, R>,
	options?: PageOptions
): (request: R) => Promise<Response> {
	return async (request) => {
		const it = await load(request);
		return it instanceof Response
			? it
			: respond(request, component, it, options);
	};
}
