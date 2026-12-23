import type { Snippet } from 'svelte';
import type { RenColor } from '../config';

export type TooltipColor = RenColor;
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
	/** Plain tooltip text */
	text?: string;

	/** Tints the bubble; neutral without one */
	color?: TooltipColor;

	/** Preferred side; flips when space runs out @default "top" */
	placement?: TooltipPlacement;

	/** Show delay in ms @default 0 */
	delay?: number;

	class?: string;

	/** The described trigger */
	children?: Snippet;

	/** Rich tooltip content, replacing `text` */
	content?: Snippet;
}
