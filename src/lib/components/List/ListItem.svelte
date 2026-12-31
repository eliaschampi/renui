<script lang="ts">
	import '../../styles/identity.css';
	import '../../styles/row.css';
	import Icon from '../Icon/Icon.svelte';
	import type { ListItemProps, ListText } from './types';
	import './ListItem.css';

	const {
		title,
		description,
		icon,
		leading,
		trailing,
		href,
		onclick,
		selected = false,
		disabled = false,
		class: className
	}: ListItemProps = $props();
</script>

{#snippet text(value: ListText)}
	{#if typeof value === 'function'}{@render value()}{:else}{value}{/if}
{/snippet}

<li
	class={[
		'ren-list-item ren-identity ren-row',
		(href || onclick) && 'ren-list-item--target',
		(href || onclick) && !disabled && 'ren-row--target',
		selected && 'ren-row--on',
		disabled && 'ren-list-item--disabled',
		className
	]}
>
	{#if leading}
		<span class="ren-list-item__above">{@render leading()}</span>
	{:else if icon}
		<Icon {icon} />
	{/if}

	<span class="ren-identity__text">
		<!-- The title is the single target; it stretches over the row. -->
		{#if href && !disabled}
			<a
				{href}
				class="ren-identity__name ren-identity__link ren-row__target"
				aria-current={selected || undefined}
				{onclick}
			>
				{@render text(title ?? '')}
			</a>
		{:else if onclick}
			<button
				type="button"
				class="ren-identity__name ren-identity__link ren-row__target"
				aria-current={selected || undefined}
				{disabled}
				{onclick}
			>
				{@render text(title ?? '')}
			</button>
		{:else if title}
			<span class="ren-identity__name">{@render text(title)}</span>
		{/if}
		{#if description}
			<span class="ren-identity__detail">{@render text(description)}</span>
		{/if}
	</span>

	{#if trailing}
		<span class="ren-identity__end ren-list-item__above">
			{@render trailing()}
		</span>
	{/if}
</li>
