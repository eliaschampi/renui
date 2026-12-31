import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [svelte()],
	resolve: { conditions: ['browser'] },
	test: {
		include: ['tests/**/*.test.{ts,mjs}'],
		// Those run in Bun, as what they test does.
		exclude: ['tests/bun/**'],
		environment: 'jsdom',
		// It keeps the files that an `import.meta.glob` found, so the tests that read
		// the sources would never see a new one.
		fsModuleCache: false,
		// Vitest empties stylesheets; source tests read them through `?raw`.
		css: { include: [/\.css\?raw/] },
		setupFiles: ['tests/setup.ts']
	}
});
