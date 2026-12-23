import type { IconSource } from '../../utils/icons';
import type { RenColor, RenDisplaySize } from '../config';

export interface IconTileProps {
	/** Icon component or registered icon name */
	icon: IconSource;

	/** @default 'primary' */
	color?: RenColor;

	/** 32, 40, 48 or 64px, as an `Avatar` of the same size @default 'md' */
	size?: RenDisplaySize;

	class?: string;
}
