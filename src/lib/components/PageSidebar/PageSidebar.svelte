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
	import './PageSidebar.css';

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
