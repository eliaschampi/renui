import type { Snippet } from 'svelte';
import type { IconSource } from '../../utils/icons';
import type { RenColor } from '../config';

export interface EmptyStateProps {
	/** Defaults to the localized "Nothing here yet" */
	title?: string;

	description?: string;

	/** Illustration URL (decorative); takes precedence over `icon` */
	image?: string;

	/** @default Inbox */
	icon?: IconSource;

	/** Tone of the icon; muted without one */
	color?: RenColor;

	class?: string;

	/** Custom visual, replacing image and icon */
	visual?: Snippet;

	/** Calls to action under the text */
	actions?: Snippet;
}
