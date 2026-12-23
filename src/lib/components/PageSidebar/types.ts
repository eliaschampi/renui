import type { Snippet } from 'svelte';
import type { IconSource } from '../../utils/icons';

export interface PageSidebarProps {
	/** Name of the side, and of the button that opens it on small screens @default "Filters" */
	title?: string;

	/** Icon of that button @default sliders */
	icon?: IconSource;

	/**
	 * Drawer state on small screens (bindable): set it to `false` once what was
	 * chosen there is applied. Wide screens always show the side
	 */
	open?: boolean;

	/** The side: filters, a tree, a list to choose from */
	sidebar: Snippet;

	/** The page beside it */
	children: Snippet;
}
