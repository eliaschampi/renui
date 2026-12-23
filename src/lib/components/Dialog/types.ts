import type { Snippet } from 'svelte';
import type { RenDisplaySize } from '../config';

export type DialogSize = RenDisplaySize;

export interface DialogProps {
	/** Visible state (bindable) */
	open?: boolean;

	/** Heading text; also the dialog's accessible name */
	title?: string;

	/** @default "md" */
	size?: DialogSize;

	/** Holds a draft: Escape and a press outside do not close it, its buttons do */
	persistent?: boolean;

	/** Its work is under way: nothing closes it until that is done */
	busy?: boolean;

	fullScreen?: boolean;

	class?: string;

	/** Custom header, replacing `title` */
	header?: Snippet;

	/** Actions row */
	footer?: Snippet;

	children?: Snippet;

	/** User dismissed it (close button, Escape or backdrop) */
	onclose?: () => void;

	/** Opening started */
	onopen?: () => void;

	/** Enter transition finished */
	onafteropen?: () => void;

	/** Exit transition finished */
	onafterclose?: () => void;
}
