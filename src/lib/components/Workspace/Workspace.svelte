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

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { on } from 'svelte/events';
	import '../../styles/fade.css';
	import { useRenLocale } from '../../i18n';
	import Button from '../Button/Button.svelte';
	import Toolbar from '../Toolbar/Toolbar.svelte';
	import type { WorkspaceProps } from './types';
	import './Workspace.css';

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
