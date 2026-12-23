import type { Snippet } from 'svelte';
import type { IconSource } from '../../utils/icons';
import type { RenColor } from '../config';
import type { HeadingLevel } from '../Heading/types';

/**
 * A surface that holds one thing. With `href` or `onclick` the whole card is
 * the target, and controls inside it still work on their own.
 */
export interface CardProps {
	title?: string;

	/** Short line over the title: what kind of thing it is */
	eyebrow?: string;

	/** Secondary line under the title */
	description?: string;

	/** Mark of the title */
	icon?: IconSource;

	/** Tone of the icon, and of the light @default 'primary' */
	color?: RenColor;

	/** Lit from its corner by its tone: the card that says what the page is about */
	lit?: boolean;

	/** Place of the title in the outline @default 3 */
	level?: HeadingLevel;

	/** What can be done with the card, beside its title */
	actions?: Snippet;

	/** Where the card leads */
	href?: string;

	/** Link browsing context */
	target?: string;

	/** Link relationship metadata */
	rel?: string;

	/** Makes the card a button; with `href`, runs on the way to it */
	onclick?: (event: MouseEvent) => void;

	/**
	 * The current one of its set: `aria-pressed` on a button card (omit it for a
	 * plain action), `aria-current` on any other
	 */
	selected?: boolean;

	/** Image URL */
	image?: string;

	/** Omit it for a decorative image */
	imageAlt?: string;

	/** Image height in pixels */
	imageHeight?: number;

	/** Custom media, replacing `image` */
	media?: Snippet;

	/** Custom header, replacing `title`, `description`, `icon` and `actions` */
	header?: Snippet;

	children?: Snippet;

	footer?: Snippet;

	/** Stacks the content with a gap @default true */
	spaced?: boolean;

	/** Name of the target when the card has no `title`; its content otherwise */
	'aria-label'?: string;

	class?: string;

	style?: string;
}
