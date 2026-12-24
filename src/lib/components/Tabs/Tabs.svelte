<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { tabs: en.tabs };
</script>

<script lang="ts">
	import '../../styles/fade.css';
	import '../../styles/switcher.css';
	import { useRenLocale } from '../../i18n';
	import { centerOn, rovingIndex } from '../../utils/roving';
	import Icon from '../Icon/Icon.svelte';
	import type { TabsProps } from './types';

	let {
		value = $bindable(),
		tabs = [],
		color = 'primary',
		orientation = 'horizontal',
		'aria-label': ariaLabel,
		class: className,
		children,
		onchange
	}: TabsProps = $props();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const tabId = (index: number) => `${uid}-tab-${index}`;
	const panelId = (index: number) => `${uid}-panel-${index}`;

	// An unknown or disabled `value` falls back to the first enabled tab, so SSR
	// renders a selected tab and the tablist always keeps one tab stop.
	const enabled = $derived(
		tabs.flatMap((tab, index) => (tab.disabled ? [] : [index]))
	);
	const activeIndex = $derived(
		enabled.find((index) => tabs[index].value === value) ?? enabled[0] ?? -1
	);

	const managedPanels = $derived(tabs.some((tab) => tab.content));

	// The first panel is there with the page; the ones a person opens come in.
	let turned = $state(false);

	function selectTab(next: string | number): void {
		const previous = tabs[activeIndex]?.value;
		if (previous === next) return;
		turned = true;
		value = next;
		onchange?.(next, previous);
	}

	function handleKeydown(event: KeyboardEvent): void {
		const at = rovingIndex(
			event,
			enabled.indexOf(activeIndex),
			enabled.length,
			orientation === 'vertical'
		);
		if (at === undefined) return;

		event.preventDefault();
		selectTab(tabs[enabled[at]].value);
		document.getElementById(tabId(enabled[at]))?.focus();
	}
</script>

<div
	class={[
		'ren-tabs',
		turned && 'ren-tabs--turned',
		`ren-tone ren-tone--${color}`,
		className
	]}
>
	<div
		{@attach centerOn(activeIndex)}
		class="ren-switcher ren-switcher--slides ren-fade ren-switcher--{orientation ===
		'vertical'
			? 'vertical'
			: 'full'}"
		role="tablist"
		aria-orientation={orientation}
		aria-label={ariaLabel ?? i18n.t.tabs}
	>
		{#each tabs as tab, index (tab.value)}
			<button
				id={tabId(index)}
				type="button"
				role="tab"
				class={[
					'ren-switcher__option',
					activeIndex === index && 'ren-switcher__option--active'
				]}
				aria-controls={managedPanels
					? panelId(index)
					: children
						? uid
						: undefined}
				aria-label={tab.ariaLabel}
				disabled={tab.disabled}
				aria-selected={activeIndex === index}
				tabindex={activeIndex === index ? 0 : -1}
				onclick={() => selectTab(tab.value)}
				onkeydown={handleKeydown}
			>
				{#if tab.icon}
					<Icon icon={tab.icon} />
				{/if}
				{#if tab.label}
					<span class="ren-switcher__label">{tab.label}</span>
				{/if}
			</button>
		{/each}
	</div>

	{#if managedPanels}
		{#each tabs as tab, index (tab.value)}
			<div
				id={panelId(index)}
				role="tabpanel"
				aria-labelledby={tabId(index)}
				hidden={activeIndex !== index}
			>
				{@render tab.content?.()}
			</div>
		{/each}
	{:else if children}
		<div
			id={uid}
			role="tabpanel"
			aria-labelledby={activeIndex >= 0 ? tabId(activeIndex) : undefined}
		>
			{@render children()}
		</div>
	{/if}
</div>

<style>
	.ren-tabs {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--ren-space-md);
	}

	[role='tablist'] {
		--ren-switcher-height: var(--ren-control-height-lg);
		gap: var(--ren-space-2xs);
	}

	.ren-switcher--vertical > button {
		white-space: normal;
		overflow-wrap: anywhere;
	}

	.ren-tabs--turned > [role='tabpanel'] {
		transition:
			opacity var(--ren-duration-base) var(--ren-easing-default),
			translate var(--ren-duration-base) var(--ren-easing-default);

		@starting-style {
			opacity: 0;
			translate: 0 calc(var(--ren-space-2xs) * var(--ren-motion-scale));
		}
	}

	@media (width > 48rem) {
		.ren-tabs:has(> .ren-switcher--vertical) {
			grid-template-columns: var(--ren-min-width-md) minmax(0, 1fr);
		}
	}
</style>
