<script module lang="ts">
	import { getContext, setContext, untrack } from 'svelte';
	import * as en from '../../i18n/en';

	const COPY = { workspacePanels: en.workspacePanels };
	const KEY = Symbol('ren-workspace');

	/** A panel, as the frame around it sees it. */
	export interface Panel {
		readonly id: string;
		readonly title: string;
		open: boolean;
	}

	interface Frame {
		/** Says that a panel is there; returns how to take it back. */
		add: (panel: Panel) => () => void;
		/** Says that it opened. */
		opened: (panel: Panel) => void;
	}

	export const useWorkspace = () => getContext<Frame>(KEY);
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { on } from 'svelte/events';
	import '../../styles/fade.css';
	import { useRenLocale } from '../../i18n';
	import Button from '../Button/Button.svelte';
	import Toolbar from '../Toolbar/Toolbar.svelte';
	import type { WorkspaceProps } from './types';

	const {
		header,
		tools,
		status,
		bleed = false,
		children,
		class: className
	}: WorkspaceProps = $props();

	const i18n = useRenLocale(COPY);

	let panels: Panel[] = $state.raw([]);
	/** Set on a small screen: the panels to bring back when there is room again. */
	let kept: Panel[] | undefined = $state.raw();
	let live = $state(false);

	setContext<Frame>(KEY, {
		add(panel) {
			panels = [...untrack(() => panels), panel];
			return () => (panels = panels.filter((other) => other !== panel));
		},
		opened(panel) {
			untrack(() => {
				if (!kept) return;
				for (const other of panels) if (other !== panel) other.open = false;
			});
		}
	});

	// A small screen has room for one panel at a time, and starts with none.
	onMount(() => {
		const small = matchMedia('(width <= 64rem)');
		function fit(): void {
			const open = kept ?? panels.filter((panel) => panel.open);
			for (const panel of panels)
				if (open.includes(panel)) panel.open = !small.matches;
			kept = small.matches ? open : undefined;
		}
		fit();
		live = true;
		return on(small, 'change', fit);
	});
</script>

<div
	class={[
		'ren-workspace',
		bleed && 'ren-workspace--bleed',
		live && 'ren-workspace--live',
		kept && 'ren-workspace--small',
		className
	]}
>
	{#if header}
		<header class="ren-workspace__header ren-workspace__shares ren-fade">
			{@render header()}
		</header>
	{/if}
	{#if tools}
		<div class="ren-workspace__tools">{@render tools()}</div>
	{/if}
	{@render children()}
	{#if kept && panels.length}
		<div class="ren-workspace__names">
			<Toolbar aria-label={i18n.t.workspacePanels}>
				{#each panels as panel (panel)}
					<Button
						variant="ghost"
						size="sm"
						pressed={panel.open}
						aria-controls={panel.id}
						onclick={() => (panel.open = !panel.open)}
					>
						{panel.title}
					</Button>
				{/each}
			</Toolbar>
		</div>
	{/if}
	{#if status}
		<footer
			class="ren-workspace__status ren-workspace__shares ren-surface ren-fade"
		>
			{@render status()}
		</footer>
	{/if}
</div>

<style>
	/* The window, shared out: that of a phone from top to bottom, the rest also from
	   side to side. What is not there leaves no gap, so each part brings its own.
	   All of it is painted glass: it may float over a picture. */
	.ren-workspace {
		--ren-surface-bg: var(--ren-sheen) var(--ren-color-surface-raised);
		--ren-workspace-gap: var(--ren-space-xs);
		--ren-workspace-top: max(
			var(--ren-workspace-gap),
			var(--ren-safe-area-top)
		);
		--ren-workspace-left: max(
			var(--ren-workspace-gap),
			var(--ren-safe-area-left)
		);
		--ren-workspace-right: max(
			var(--ren-workspace-gap),
			var(--ren-safe-area-right)
		);
		--ren-workspace-bottom: max(
			var(--ren-workspace-gap),
			var(--ren-safe-area-bottom)
		);
		display: grid;
		grid-template:
			'header header' auto
			'tools stage' minmax(0, 1fr)
			'panel panel' auto
			'names names' auto
			'status status' auto
			/ auto minmax(0, 1fr);
		block-size: 100dvh;
		padding: var(--ren-workspace-top) var(--ren-workspace-right)
			var(--ren-workspace-bottom) var(--ren-workspace-left);
		overflow: clip;
		isolation: isolate;
	}

	/* The stage gives way first, down to a width of its own; then the panels. */
	@media (width > 40rem) {
		.ren-workspace {
			--ren-workspace-gap: var(--ren-space-sm);
			grid-template:
				'header header header header' auto
				'tools start stage end' minmax(0, 1fr)
				'bottom bottom bottom bottom' auto
				'names names names names' auto
				'status status status status' auto
				/ auto auto minmax(var(--ren-max-width-sm), 1fr) auto;
		}
	}

	:global(:where(.ren-workspace > *)) {
		position: relative;
		grid-area: stage;
		min-inline-size: 0;
		min-block-size: 0;
	}

	/* As in a drawing tool: a bar of the stage, at its foot. */
	.ren-workspace > :global(.ren-toolbar) {
		place-self: end center;
	}

	.ren-workspace--bleed
		> :global(:not([class*='ren-workspace__'], .ren-toolbar)) {
		grid-area: 1 / 1 / -1 / -1;
		margin: calc(var(--ren-workspace-top) * -1)
			calc(var(--ren-workspace-right) * -1)
			calc(var(--ren-workspace-bottom) * -1)
			calc(var(--ren-workspace-left) * -1);
		z-index: -1;
	}

	/* One at the start, one at the end and what is between them in the middle of the
	   window, as long as both leave it there. */
	.ren-workspace__shares {
		display: grid;
		grid-template-columns:
			minmax(max-content, 1fr) max-content
			minmax(max-content, 1fr);
		align-items: center;
		gap: var(--ren-workspace-gap);
		overflow: auto hidden;
		scrollbar-width: none;

		> :global(*) {
			max-inline-size: none;
		}

		> :global(:nth-child(2)) {
			justify-self: center;
		}

		> :global(:last-child) {
			grid-column: 3;
			justify-self: end;
		}

		> :global(:first-child) {
			grid-column: 1;
			justify-self: start;
		}
	}

	/* From edge to edge of the window, with room under it for the shadows; where
	   there is no tool, the stage hears the pointer. */
	.ren-workspace__header {
		grid-area: header;
		margin: calc(var(--ren-workspace-top) * -1)
			calc(var(--ren-workspace-right) * -1)
			calc(var(--ren-workspace-gap) - var(--ren-space-2xl))
			calc(var(--ren-workspace-left) * -1);
		padding: var(--ren-workspace-top) var(--ren-workspace-right)
			var(--ren-space-2xl) var(--ren-workspace-left);
		pointer-events: none;

		> :global(*) {
			pointer-events: auto;
		}
	}

	.ren-workspace__tools {
		grid-area: tools;
		margin-inline-end: var(--ren-workspace-gap);
		pointer-events: none;

		> :global(*) {
			pointer-events: auto;
		}
	}

	.ren-workspace__names {
		grid-area: names;
		display: grid;
		justify-items: center;
		margin-block-start: var(--ren-workspace-gap);
	}

	.ren-workspace__status {
		--ren-surface-radius-local: var(--ren-radius-base);
		grid-area: status;
		min-block-size: var(--ren-control-height-xs);
		margin-block-start: var(--ren-workspace-gap);
		padding-inline: var(--ren-space-md);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-xs);
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-tight);
		white-space: nowrap;
	}
</style>
