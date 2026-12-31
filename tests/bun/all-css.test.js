import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { allCss } from '../../scripts/all-css.mjs';

test('regenerating all.css never imports the previous output', () => {
	const root = mkdtempSync(join(tmpdir(), 'ren-css-'));
	try {
		mkdirSync(join(root, 'styles'));
		writeFileSync(
			join(root, 'styles/base.css'),
			'@layer ren.base;\n@layer ren.base { button { display: flex } }'
		);
		const css = allCss(root);
		expect(css).toContain('button');
		writeFileSync(join(root, 'styles/all.css'), css);
		expect(allCss(root)).toBe(css);
	} finally {
		rmSync(root, { recursive: true });
	}
});
