<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		pageSidebarTitle: en.pageSidebarTitle,
		pageSidebarClose: en.pageSidebarClose
	};
</script>

<script lang="ts">
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import '../../styles/drawer.css';
	import { useRenLocale } from '../../i18n';
	import { createOverlay } from '../../utils/overlay.svelte';
	import Button from '../Button/Button.svelte';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import type { PageSidebarProps } from './types';

	let {
		id: ownId,
		title,
		icon = SlidersHorizontal,
		open = $bindable(false),
		sidebar,
		children
	}: PageSidebarProps = $props();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const id = $derived(ownId ?? `ren-page-sidebar-${uid}`);
	const name = $derived(title ?? i18n.t.pageSidebarTitle);

	let side: HTMLElement | undefined = $state();
	let height = $state(0);

	const drawer = createOverlay(() => side, {
		popover: 'auto',
		onopen: () => (open = true),
		onshown: () => side?.focus(),
		onclose: () => (open = false)
	});

	$effect(() => (open ? drawer.show() : drawer.hide()));
</script>

<div class="ren-page-sidebar">
	<!-- One element for the column and for the drawer (styles/drawer.css). -->
	<aside
		bind:this={side}
		bind:offsetHeight={height}
		style:--ren-page-sidebar-height="{height}px"
		{id}
		{...drawer.props}
		class="ren-page-sidebar__side ren-drawer ren-surface ren-flow ren-scrollbar ren-scroll-contain"
		aria-label={name}
		tabindex="-1"
	>
		<div class="ren-page-sidebar__head">
			<p class="ren-page-sidebar__title">{name}</p>
			<CloseButton label={i18n.t.pageSidebarClose} onclick={drawer.hide} />
		</div>
		{@render sidebar()}
	</aside>

	<div class="ren-page-sidebar__main">
		{#if !ownId}
			<Button
				variant="border"
				{icon}
				class="ren-page-sidebar__open"
				popovertarget={id}
			>
				{name}
			</Button>
		{/if}
		{@render children()}
	</div>
</div>

<style>
	.ren-page-sidebar {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--ren-layout-gap);
	}

	.ren-page-sidebar__side {
		padding: calc(var(--ren-space-md) + var(--ren-space-2xs));
	}

	.ren-page-sidebar__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ren-space-xs);
	}

	.ren-page-sidebar__title {
		font-size: var(--ren-font-size-lg);
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-tight);
	}

	.ren-page-sidebar__main {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--ren-layout-gap);
		min-inline-size: 0;
	}

	.ren-page-sidebar__main > :global(.ren-page-sidebar__open) {
		align-self: flex-start;
	}

	/* As wide as in the drawer, so what it holds is laid out once. It follows the
	   page under the bar of the shell, without a scroll bar of its own: a taller one
	   goes up until its end is in view. */
	@media screen and (width > 64rem) {
		.ren-page-sidebar {
			grid-template-columns: var(--ren-sidebar-width-mobile) minmax(0, 1fr);
		}

		.ren-page-sidebar__side:not(:popover-open) {
			align-self: start;
			inset-block-start: min(
				var(--ren-sticky-top, 0px) + var(--ren-space-xs),
				100dvh - var(--ren-page-sidebar-height) - var(--ren-space-xs)
			);
			overflow: visible;

			.ren-page-sidebar__head {
				display: none;

				+ :global(*) {
					margin-block-start: 0;
				}
			}
		}

		:global(.ren-page-sidebar__open[popovertarget]) {
			display: none;
		}
	}
</style>
