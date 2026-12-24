import type { Snippet } from 'svelte';

export interface ToolbarProps {
	/** What it works on, at its start: the name of a document. Also names the toolbar */
	title?: string;

	/** Beside the title: a version, a state */
	description?: string;

	/** @default "horizontal" */
	orientation?: 'horizontal' | 'vertical';

	/** Name of the toolbar @default its title */
	'aria-label'?: string;

	/**
	 * The tools: `Button`, `SegmentedControl`, `ToggleGroup`, `Dropdown`, `Select`.
	 * A `Divider` across it tells one group from the next
	 */
	children?: Snippet;

	class?: string;
}
