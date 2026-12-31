/// <reference types="vite/client" />

/** The text of every source of the library. */
export const SOURCES = import.meta.glob<string>(
	'../src/lib/**/*.{css,svelte,ts}',
	{ query: '?raw', import: 'default', eager: true }
);
export const sourcesOf = (path: RegExp) =>
	Object.fromEntries(Object.entries(SOURCES).filter(([key]) => path.test(key)));
