import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { IconSource } from '../../utils/icons';
import type { RenColor, RenDisplaySize } from '../config';

export type ButtonVariant = 'filled' | 'gradient' | 'border' | 'flat' | 'ghost';

/**
 * Action or link. Any global HTML attribute (`title`, `id`, `data-*`,
 * `aria-*`, event handlers) passes through to the rendered element.
 */
export interface ButtonProps extends Omit<
	HTMLAttributes<HTMLElement>,
	'color'
> {
	/**
	 * How much it asks for: `filled` is the one action of a view, `gradient` is
	 * `filled` with a light across it, `border` and `ghost` stay quiet around it,
	 * `flat` is a tinted shortcut
	 * @default 'filled'
	 */
	variant?: ButtonVariant;
	/** Tone @default 'primary' */
	color?: RenColor;
	/** Size on the shared display scale @default 'md' */
	size?: RenDisplaySize;
	/** Icon component or registered icon name */
	icon?: IconSource;
	/** Place the icon after the label */
	iconAfter?: boolean;
	/** Shows a spinner and blocks activation */
	loading?: boolean;
	disabled?: boolean;
	/** Toggle-button state (`aria-pressed`); omit for plain actions */
	pressed?: boolean;
	/** Native button type @default 'button' */
	type?: 'button' | 'submit' | 'reset';
	/** Id of the popover it opens and closes; the browser does it, without script */
	popovertarget?: HTMLButtonAttributes['popovertarget'];
	/** Renders a crawlable link instead of a button */
	href?: string;
	/** Link target (only with `href`) */
	target?: string;
	/** Link relationship (only with `href`) */
	rel?: string;
	/** Download the linked resource (only with `href`) */
	download?: string | boolean;
	/**
	 * Renders the `<summary>` of the parent native `<details>`: a disclosure
	 * toggle that works without JavaScript and reads as pressed while open.
	 * Not with `href`.
	 */
	summary?: boolean;
}
