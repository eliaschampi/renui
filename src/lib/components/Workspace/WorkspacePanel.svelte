<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { close: en.close, workspaceResize: en.workspaceResize };

	/** In pixels: what an arrow and a page key move the edge. */
	const STEP = 16;
	const PAGE = 64;

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import '../../styles/fade.css';
	import { useRenLocale } from '../../i18n';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import type { WorkspacePanelProps } from './types';
	import { type Panel, useWorkspace } from './Workspace.svelte';
	import './WorkspacePanel.css';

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
		'ren-workspace-panel',
		`ren-workspace-panel--${side}`,
		open && 'ren-workspace-panel--open',
		className
	]}
	style:--ren-workspace-min="{min}px"
	style:contain-intrinsic-size="{length}px"
	aria-label={title}
>
	<div bind:this={pane} class="ren-workspace-panel__pane ren-surface">
		<div class="ren-workspace-panel__head">
			<h2 class="ren-workspace-panel__title">{title}</h2>
			{@render actions?.()}
			<CloseButton
				class="ren-workspace-panel__close"
				label={i18n.t.close}
				onclick={() => (open = false)}
			/>
		</div>
		<div
			class="ren-workspace-panel__body ren-scrollbar ren-fade ren-fade--block"
		>
			{@render children()}
		</div>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (A separator with a value is a control: the window splitter of ARIA.) -->
	<div
		class="ren-workspace-panel__grip"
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
