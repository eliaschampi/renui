<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { tabs: en.tabs };

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import '../../styles/fade.css';
	import '../../styles/switcher.css';
	import { useRenLocale } from '../../i18n';
	import { centerOn, rovingIndex } from '../../utils/roving';
	import Icon from '../Icon/Icon.svelte';
	import type { TabsProps } from './types';
	import './Tabs.css';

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
