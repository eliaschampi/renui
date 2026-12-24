<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { close: en.close, workspaceResize: en.workspaceResize };

	/** In pixels: what an arrow and a page key move the edge. */
	const STEP = 16;
	const PAGE = 64;
</script>

<script lang="ts">
	import '../../styles/fade.css';
	import { useRenLocale } from '../../i18n';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import type { WorkspacePanelProps } from './types';
	import { type Panel, useWorkspace } from './Workspace.svelte';

	let {
		id: ownId,
		side,
		title,
		open = $bindable(true),
		size = $bindable(),
		min: ownMin,
		max: ownMax,
		actions,
		children,
		class: className
	}: WorkspacePanelProps = $props();

	const i18n = useRenLocale(COPY);
	const frame = useWorkspace();
	const uid = $props.id();
	const id = $derived(ownId ?? `ren-panel-${uid}`);

	const bottom = $derived(side === 'bottom');
	const usual = $derived(bottom ? 220 : 264);
	const min = $derived(ownMin ?? (bottom ? 120 : 200));
	const max = $derived(ownMax ?? (bottom ? 480 : 440));
	const length = $derived(size ?? usual);

	let panel: HTMLElement | undefined = $state();
	let pane: HTMLElement | undefined = $state();
	/** While its edge is held: the length and the point it was taken at. */
	let held: { length: number; point: number } | undefined;

	const self: Panel = {
		get id() {
			return id;
		},
		get title() {
			return title;
		},
		get open() {
			return open;
		},
		set open(value) {
			open = value;
		}
	};

	$effect(() => frame.add(self));
	$effect(() => {
		if (open) frame.opened(self);
	});

	/** As long as it is seen, which is less than asked for where there is no room. */
	const seen = () =>
		(bottom ? pane?.offsetHeight : pane?.offsetWidth) ?? length;

	/** Along the way it grows. */
	const point = ({ clientX, clientY }: PointerEvent) =>
		side === 'start' ? clientX : bottom ? -clientY : -clientX;

	/** The edge follows the hand without a render: one style of one element. */
	function draw(next: number): void {
		if (!panel) return;
		const fits = Math.min(max, Math.max(min, next));
		panel.style.containIntrinsicSize = `${fits}px`;
	}

	/** What it could not take now, it does not take later either. */
	function settle(): void {
		size = seen();
		draw(size);
	}

	function resize(next: number): void {
		draw(next);
		settle();
	}

	function take(event: PointerEvent): void {
		if (event.button) return;
		(event.currentTarget as Element).setPointerCapture(event.pointerId);
		held = { length: seen(), point: point(event) };
	}

	function follow(event: PointerEvent): void {
		if (held) draw(held.length + point(event) - held.point);
	}

	function release(): void {
		if (held) settle();
		held = undefined;
	}

	function handleKeydown(event: KeyboardEvent): void {
		const { key } = event;
		if (key === 'Escape' && held) {
			held = undefined;
			draw(length);
			return;
		}
		const grow =
			side === 'start' ? 'ArrowRight' : bottom ? 'ArrowUp' : 'ArrowLeft';
		const shrink =
			side === 'start' ? 'ArrowLeft' : bottom ? 'ArrowDown' : 'ArrowRight';
		const next = {
			[grow]: seen() + STEP,
			[shrink]: seen() - STEP,
			PageUp: seen() + PAGE,
			PageDown: seen() - PAGE,
			Home: min,
			End: max
		}[key];
		if (next === undefined) return;
		event.preventDefault();
		resize(next);
	}
</script>

<aside
	bind:this={panel}
	{id}
	class={[
		'ren-workspace__panel',
		`ren-workspace__panel--${side}`,
		open && 'ren-workspace__panel--open',
		className
	]}
	style:--ren-workspace-min="{min}px"
	style:contain-intrinsic-size="{length}px"
	aria-label={title}
>
	<div bind:this={pane} class="ren-workspace__pane ren-surface">
		<div class="ren-workspace__head">
			<h2 class="ren-workspace__title">{title}</h2>
			{@render actions?.()}
			<CloseButton
				class="ren-workspace__close"
				label={i18n.t.close}
				onclick={() => (open = false)}
			/>
		</div>
		<div class="ren-workspace__body ren-scrollbar ren-fade ren-fade--block">
			{@render children()}
		</div>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (A separator with a value is a control: the window splitter of ARIA.) -->
	<div
		class="ren-workspace__grip"
		role="separator"
		tabindex="0"
		aria-label={i18n.t.workspaceResize(title)}
		aria-controls={id}
		aria-orientation={bottom ? 'horizontal' : 'vertical'}
		aria-valuemin={min}
		aria-valuemax={max}
		aria-valuenow={Math.round(length)}
		onpointerdown={take}
		onpointermove={follow}
		onlostpointercapture={release}
		ondblclick={() => resize(usual)}
		onkeydown={handleKeydown}
	></div>
</aside>

<style>
	/* What is around the glass is the gap to the stage, where its edge is held. It
	   casts its shadow on the stage. On a phone it is a sheet between that and the
	   names of the panels. */
	.ren-workspace__panel {
		z-index: 1;
		grid-area: panel;
		display: none;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		padding-block-start: var(--ren-workspace-gap);
	}

	:global(.ren-workspace--small) > .ren-workspace__panel--open {
		display: grid;
	}

	/* It comes from its side when it is called, not with the page. */
	:global(.ren-workspace--live) > .ren-workspace__panel {
		transition:
			opacity var(--ren-duration-base) var(--ren-easing-default),
			translate var(--ren-duration-base) var(--ren-easing-default);

		@starting-style {
			opacity: 0;
			translate: var(--ren-workspace-from, 0 var(--ren-space-lg));
		}
	}

	@media (width > 64rem) {
		.ren-workspace__panel--open {
			display: grid;
		}

		.ren-workspace__panel :global(.ren-workspace__close) {
			display: none;
		}
	}

	.ren-workspace__pane {
		--ren-surface-radius-local: var(--ren-radius-panel);
		display: flex;
		flex-direction: column;
		max-block-size: 45dvh;
	}

	.ren-workspace__head {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: var(--ren-space-2xs);
		min-block-size: var(--ren-space-3xl);
		padding-inline: var(--ren-space-md) var(--ren-space-xs);
	}

	.ren-workspace__title {
		flex: 1;
		min-inline-size: 0;
		overflow: hidden;
		font-size: var(--ren-font-size-base);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.ren-workspace__body {
		flex: 1;
		min-block-size: 0;
		padding: 0 var(--ren-space-md) var(--ren-space-md);
		overflow: hidden auto;
		overscroll-behavior: contain;
	}

	/* A list that has the panel for itself needs no tile: its rows take the width,
	   and their marks start under the title. */
	.ren-workspace__body > :global(.ren-list) {
		inline-size: auto;
		margin-inline: calc(var(--ren-space-xs) * -1);
		padding: 0;
		background: none;
		border: 0;
	}

	.ren-workspace__grip {
		display: none;
	}

	/* On the rest it stands at its side, as long as it was asked to be: that is the
	   content the grid takes it to have, so its track goes from the least it can be
	   to that. Nothing it holds is measured, nor moves what is outside. */
	@media (width > 40rem) {
		.ren-workspace__panel {
			box-sizing: content-box;
			contain: size layout style;
		}

		.ren-workspace__pane {
			max-block-size: none;
		}

		.ren-workspace__panel--start {
			--ren-workspace-from: calc(var(--ren-space-lg) * -1) 0;
			grid-area: start;
			min-inline-size: var(--ren-workspace-min);
			padding-block: 0;
			padding-inline-end: var(--ren-workspace-gap);
		}

		.ren-workspace__panel--end {
			--ren-workspace-from: var(--ren-space-lg) 0;
			grid-area: end;
			min-inline-size: var(--ren-workspace-min);
			padding-block: 0;
			padding-inline-start: var(--ren-workspace-gap);
		}

		.ren-workspace__panel--bottom {
			grid-area: bottom;
			min-block-size: var(--ren-workspace-min);
		}

		.ren-workspace__grip {
			--ren-workspace-line: inset(
				calc(50% - var(--ren-space-md)) 0 round var(--ren-radius-full)
			);
			position: absolute;
			inset: 0 0 0 auto;
			display: grid;
			justify-content: center;
			inline-size: var(--ren-workspace-gap);
			cursor: col-resize;
			outline: none;
			touch-action: none;
			user-select: none;

			/* Dark and light at once: it is seen on any picture. */
			&::before {
				content: '';
				inline-size: var(--ren-space-2xs);
				background: var(--ren-color-text-muted);
				border: solid var(--ren-color-surface-raised);
				border-width: 0 var(--ren-border-width-thin);
				clip-path: var(--ren-workspace-line);
				transition:
					clip-path var(--ren-duration-base) var(--ren-easing-default),
					background-color var(--ren-duration-fast) var(--ren-easing-default);
			}

			/* A finger is wider than the gap. */
			@media (pointer: coarse) {
				&::after {
					content: '';
					position: absolute;
					inset: calc(var(--ren-space-xs) * -1);
				}
			}

			&:is(:hover, :focus-visible, :active)::before {
				background: var(--ren-color-primary);
				clip-path: inset(0 round var(--ren-radius-full));
			}
		}

		.ren-workspace__panel--end > .ren-workspace__grip {
			inset: 0 auto 0 0;
		}

		.ren-workspace__panel--bottom > .ren-workspace__grip {
			--ren-workspace-line: inset(
				0 calc(50% - var(--ren-space-md)) round var(--ren-radius-full)
			);
			inset: 0 0 auto;
			align-content: center;
			justify-content: stretch;
			inline-size: auto;
			block-size: var(--ren-workspace-gap);
			cursor: row-resize;

			&::before {
				inline-size: auto;
				block-size: var(--ren-space-2xs);
				border-width: var(--ren-border-width-thin) 0;
			}
		}
	}
</style>
