import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { IconSource } from '../../utils/icons';

export interface NavLink {
	label: string;

	href: string;

	icon: IconSource;

	/** The page you are on */
	current?: boolean;

	/** A count at the end of its row; a dot on the rail */
	badge?: string | number;
}

/** Links behind one name: they open in place, or beside the rail. */
export interface NavGroup {
	label: string;

	icon: IconSource;

	items: NavLink[];
}

export type NavItem = NavLink | NavGroup;

export interface AppShellProps {
	/** The navigation */
	items: NavItem[];

	/**
	 * Page name in the sticky bar. @default the current link
	 */
	title?: string;

	/** Folds the navigation to its icons on wide screens (bindable) */
	rail?: boolean;

	/** Name of the navigation landmark @default "Navigation" */
	'aria-label'?: string;

	/** Above the links: a `SidebarHeader`, a logo, a workspace switcher */
	header?: Snippet;

	/** End of the bar: search, account menu */
	actions?: Snippet;

	/** The page, inside `<main>` */
	children?: Snippet;

	/**
	 * A link of `items` was pressed. SvelteKit needs nothing here; another client
	 * router takes over with `event.preventDefault()`.
	 */
	onnavigate?: (event: MouseEvent, link: NavLink) => void;
}

/**
 * Who or what the app is open as. With `onclick`, or as the trigger of a
 * `Dropdown` (`<SidebarHeader {...props} />`), it is the button that switches it.
 */
export interface SidebarHeaderProps extends Pick<
	HTMLButtonAttributes,
	| 'id'
	| 'disabled'
	| 'popovertarget'
	| 'aria-label'
	| 'aria-haspopup'
	| 'aria-expanded'
	| 'aria-controls'
	| 'onclick'
	| 'onkeydown'
> {
	/** Also drives the initials */
	name: string;

	/** Role, email, identifier */
	description?: string;

	/** Photo or logo URL */
	src?: string;

	/** Picture behind it: a URL, or your own markup */
	cover?: string | Snippet;

	/** After the text; hidden on the rail @default the mark of a switcher, when it is one */
	trailing?: Snippet;

	class?: string;
}
