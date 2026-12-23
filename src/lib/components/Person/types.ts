import type { Snippet } from 'svelte';
import type { AvatarColor, AvatarSize } from '../Avatar/types';

/** Someone, by their face and name. */
export interface PersonProps {
	/** Also drives the initials of the avatar */
	name?: string;

	/** Secondary line: email, role, identifier */
	description?: string;

	/** Photo URL */
	src?: string;

	/** Avatar and type scale together @default 'md' */
	size?: AvatarSize;

	/** Avatar color @default 'primary' */
	color?: AvatarColor;

	/** Turns the whole identity into one link */
	href?: string;

	/** After the text, e.g. actions; stays independently clickable */
	trailing?: Snippet;

	class?: string;
}
