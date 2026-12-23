import type { Snippet } from 'svelte';
import type { IconSource } from '../../utils/icons';
import type { RenColor, RenDisplaySize } from '../config';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Names a page or a section. A `Card` or a `Dialog` draws its own. */
export interface HeadingProps {
	title: string;

	/** Place in the outline: 1 names the page, 2 a section of it */
	level: HeadingLevel;

	/** Secondary line */
	description?: string;

	icon?: IconSource;

	/** Tone of the icon @default 'primary' */
	color?: RenColor;

	/** What can be done here, at the end; it wraps below when space runs out */
	actions?: Snippet;

	/** Follows the level: 1 `xl`, 2 `lg`, 3 `md`, the rest `sm` */
	size?: RenDisplaySize;

	/** Id of the heading element, for `aria-labelledby` */
	id?: string;

	class?: string;
}
