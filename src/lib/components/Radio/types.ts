import type { Snippet } from 'svelte';
import type { RenColor, RenCompactSize } from '../config';

export type RadioSize = RenCompactSize;
export type RadioColor = RenColor;

export interface RadioProps {
	/** Selected value (bindable) */
	group?: unknown;
	/** Radio value */
	value: unknown;
	/** Label text */
	label?: string;
	/** Secondary line (inside label — full card stays clickable) */
	description?: string;
	/** A row with a ground of its own (auto when `description` is set) */
	option?: boolean;
	/** Disables interaction on option cards (e.g. while saving) */
	busy?: boolean;
	/** Id of the input, to point a `<label for>` at it */
	id?: string;
	/** Radio name (for grouping) */
	name?: string;
	/** Size variant */
	size?: RadioSize;
	/** Color variant */
	color?: RadioColor;
	/** Disabled state */
	disabled?: boolean;
	/** One radio of the group must be chosen before the form submits */
	required?: boolean;
	/** Custom CSS class */
	class?: string;
	/** Children snippet for custom label */
	children?: Snippet;
	/** Change event handler */
	onchange?: (value: unknown, event: Event) => void;
	/** Accessible label for screen readers when visual label is custom/hidden */
	'aria-label'?: string;
}
