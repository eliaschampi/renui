import { Edits } from './edits';
import { type ParseOptions, parseComponent, walk, type Node } from './parse';
import { compileScript } from './script';
import { type Part, Template } from './template';

/** Parts that give their HTML as one expression, without statements. */
const isInline = (parts: Part[]): boolean =>
	parts.every(
		(part) =>
			typeof part === 'string' ||
			part.is === 'html' ||
			(part.is === 'if' && isInline(part.yes) && isInline(part.no))
	);

/** One template literal, so neighbors are joined in one go. */
const inline = (parts: Part[]): string =>
	`\`${parts
		.map((part) => {
			if (typeof part === 'string')
				return part.replace(/[\\`]|\$(?=\{)/g, '\\$&');
			if (part.is === 'if')
				return `\${${part.test} ? ${inline(part.yes)} : ${inline(part.no)}}`;
			return `\${${'code' in part ? part.code : ''}}`;
		})
		.join('')}\``;

/** The parts as statements that add to `$o`. */
function write(parts: Part[]): string {
	const lines: string[] = [];
	let run: Part[] = [];
	const flush = () => {
		if (run.length) lines.push(`$o += ${inline(run)};`);
		run = [];
	};
	for (const part of parts) {
		if (isInline([part])) {
			run.push(part);
			continue;
		}
		flush();
		if (typeof part === 'string' || part.is === 'html') continue;
		if (part.is === 'code') lines.push(part.code);
		else if (part.is === 'block')
			lines.push(`${part.open}\n${write(part.parts)}\n${part.close}`);
		else {
			lines.push(`if (${part.test}) {\n${write(part.yes)}\n}`);
			if (part.no.length) lines.push(`else {\n${write(part.no)}\n}`);
		}
	}
	flush();
	return lines.join('\n');
}

export interface Compiled {
	/** TypeScript whose default export draws the component */
	code: string;
	/** Its scoped styles */
	css?: string;
}

/** A component as a function of its props that returns HTML. */
export function compileComponent(
	source: string,
	path: string,
	options: ParseOptions & { runtime: string }
): Compiled {
	const component = parseComponent(source, path, options);
	const { root, scope } = component;
	for (const node of (root.module?.content.body ?? []) as unknown as Node[])
		walk(node.type === 'ExportNamedDeclaration' && node.declaration, (it) => {
			if (it.type === 'VariableDeclarator' && it.id.name === 'client')
				component.refuse(
					node,
					'This component is useless without script, and a page sends none',
					'use it inside a component whose name ends in .island.svelte'
				);
		});
	const edits = new Edits(source);
	const script = compileScript(component, edits, options.own);
	const template = new Template(component, edits);
	const { module, body } = template.page();
	const [shared, drawing] = [write(module), write(body)];
	const code = `import * as $ from ${JSON.stringify(options.runtime)};
${script.module}
const $still = Array.from({ length: ${template.stills} }, () => ({}));
const $leaves = [${template.leaves.map((it) => `new Set(${it})`).join(', ')}];
${shared}
export default function draw($props) {
let $o = '';
${script.instance(template.reads)}
${drawing}
return $o;
}`;
	return { code, css: scope?.css };
}
