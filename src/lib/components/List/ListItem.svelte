<script lang="ts">
	import '../../styles/identity.css';
	import '../../styles/row.css';
	import Icon from '../Icon/Icon.svelte';
	import type { ListItemProps, ListText } from './types';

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

<style>
	.ren-list-item {
		--ren-identity-name: var(--ren-list-name, var(--ren-font-size-base));
		--ren-identity-detail: var(--ren-list-detail, var(--ren-font-size-sm));
		--ren-identity-corner: var(--ren-radius-option);
		flex-wrap: wrap;
		align-items: center;
		gap: var(--ren-space-2xs) var(--ren-space-sm);
	}

	/* What is only read is ruled like a table; what is pressed is a row of its
	   own that lights up. */
	:global(.ren-list-item:not(.ren-list-item--target))
		+ .ren-list-item:not(.ren-list-item--target)::before {
		content: '';
		position: absolute;
		inset: 0 var(--ren-space-xs) auto;
		border-block-start: var(--ren-border-width-thin) solid
			var(--ren-color-border-light);
	}

	:global(.ren-list-item--target) + .ren-list-item--target {
		margin-block-start: var(--ren-space-3xs);
	}

	/* The trailing part drops under the text once there is no room for both. */
	.ren-list-item > .ren-identity__text {
		flex-basis: calc(var(--ren-min-width-sm) - var(--ren-space-md));
	}

	.ren-list-item .ren-identity__name {
		color: inherit;
		font-size: var(--ren-identity-name);
		font-weight: var(--ren-font-weight-medium);
	}

	.ren-list-item > .ren-identity__end {
		margin-inline-start: auto;
	}

	/* Above the stretched target, so what it holds stays pressable. */
	.ren-list-item__above {
		position: relative;
		z-index: 1;
	}

	.ren-list-item--disabled {
		opacity: var(--ren-opacity-disabled);
	}

	.ren-list-item--disabled .ren-identity__link {
		cursor: default;
	}
</style>
