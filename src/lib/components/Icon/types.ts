import type { RenColor, RenSize } from '../config';
import type { IconSource } from '../../utils/icons';

export type IconColor = RenColor | 'muted' | 'inherit' | `var(--ren-${string})`;

export interface IconProps {
	/** Lucide-compatible component, or a name registered with `registerIcons` */
	icon?: IconSource;

	/** Semantic color or RenUI color token */
	color?: IconColor;

	/** A step of the scale or a CSS length @default fits the control that holds it, 18px on its own */
	size?: RenSize | string;

	/** Line width in px, the same at every size @default `--ren-icon-stroke` (1.5) */
	stroke?: number;

	/** Additional CSS classes */
	class?: string;

	/** Accessible name for meaningful standalone icons; omitted icons are decorative */
	'aria-label'?: string;
}
