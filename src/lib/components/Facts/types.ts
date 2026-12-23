import type { Snippet } from 'svelte';
import type { IconSource } from '../../utils/icons';
import type { RenColor } from '../config';

/** What is known about something: names and their values. */
export interface FactsProps {
	/** `Fact`s */
	children?: Snippet;

	/** Minimum column width. Defaults to --ren-min-width-md with icons, --ren-min-width-sm otherwise. */
	min?: string;

	class?: string;
}

export interface FactProps {
	/** What it is */
	label: string;

	/** How much, who, when… */
	value?: string | number | null;

	icon?: IconSource;

	/** Tone of the icon tile @default 'primary' */
	color?: RenColor;

	/** Open the detail from the label or anywhere on the tile. */
	onclick?: (event: MouseEvent) => void;
	/** Distinguishes actions with the same label. */
	'aria-label'?: string;

	/** Rich value, replacing `value` */
	children?: Snippet;

	class?: string;
}
