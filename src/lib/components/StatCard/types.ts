import type { IconSource } from '../../utils/icons';
import type { RenColor } from '../config';

/** One number that matters, and what it is. */
export interface StatCardProps {
	/** What the number is */
	title: string;

	value: number | string;

	icon?: IconSource;

	/** Tone of the icon @default 'primary' */
	color?: RenColor;

	/** What puts the number in context */
	description?: string;

	/** Where its detail is */
	href?: string;

	class?: string;
}
