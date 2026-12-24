import type { Snippet } from 'svelte';

/** The frame of a tool: what is worked on in the middle, the rest around it. */
export interface WorkspaceProps {
	/**
	 * Over everything: up to three `Toolbar`. The first stands at the start, the last
	 * at the end and the one between them in the middle
	 */
	header?: Snippet;

	/** At the start edge, always in one place: a vertical `Toolbar` */
	tools?: Snippet;

	/** Under everything, shared out as the header is: what is chosen, a zoom, a state */
	status?: Snippet;

	/**
	 * The stage runs under the header and the panels, up to the edges of the window:
	 * a map, a picture, a board without end. Nothing on it moves when a panel does
	 */
	bleed?: boolean;

	/**
	 * Each `WorkspacePanel` and the stage, in reading order. The stage is whatever is
	 * not a panel: a canvas, or a canvas and what is drawn over it. A `Toolbar` among
	 * them floats at its foot
	 */
	children: Snippet;

	class?: string;
}

export interface WorkspacePanelProps {
	id?: string;

	/** Where it stands; its opposite edge is the one that is dragged */
	side: 'start' | 'end' | 'bottom';

	/** Drawn over what it holds; also its accessible name */
	title: string;

	/**
	 * Whether it is on screen (bindable), for a button of yours to show and hide it.
	 * On a small screen panels are sheets under the stage, one at a time: they start
	 * closed, and what was open comes back with the room for it
	 * @default true
	 */
	open?: boolean;

	/**
	 * Its width, or the height of a bottom one, in pixels (bindable). It gives way
	 * down to `min` before the stage does; a double press on its edge resets it
	 * @default 264, or 220 at the bottom
	 */
	size?: number;

	/** In pixels @default 200, or 120 at the bottom */
	min?: number;

	/** In pixels @default 440, or 480 at the bottom */
	max?: number;

	/** Beside the title: a button to add, a menu */
	actions?: Snippet;

	children: Snippet;

	class?: string;
}
