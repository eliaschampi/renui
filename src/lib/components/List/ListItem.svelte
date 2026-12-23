<script lang="ts">
	import '../../styles/identity.css';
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
		'ren-list-item ren-identity',
		(href || onclick) && 'ren-list-item--target',
		selected && 'ren-list-item--selected',
		disabled && 'ren-list-item--disabled',
		className
	]}
>
	{#if leading}
		<span class="ren-list-item__above">{@render leading()}</span>
	{:else if icon}
		<Icon {icon} size="sm" class="ren-identity__glyph" />
	{/if}

	<span class="ren-identity__text">
		<!-- The title is the single target; it stretches over the row. -->
		{#if href && !disabled}
			<a
				{href}
				class="ren-identity__name ren-identity__link"
				aria-current={selected || undefined}
				{onclick}
			>
				{@render text(title ?? '')}
			</a>
		{:else if onclick}
			<button
				type="button"
				class="ren-identity__name ren-identity__link"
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
		position: relative;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--ren-space-2xs) var(--ren-space-xs);
		min-block-size: var(--ren-row-height);
		padding-block: var(--ren-list-pad, var(--ren-space-xs));
	}

	/* What is only read is ruled like a table; what is pressed is a row of its
	   own that lights up. */
	:global(.ren-list-item:not(.ren-list-item--target))
		+ .ren-list-item:not(.ren-list-item--target) {
		border-block-start: var(--ren-border-width-thin) solid
			var(--ren-color-border-light);
	}

	.ren-list-item--target {
		padding-inline: var(--ren-space-xs);
		border-radius: var(--ren-radius-control);
		transition: background-color var(--ren-duration-fast)
			var(--ren-easing-default);
	}

	:global(.ren-list-item--target) + .ren-list-item--target {
		margin-block-start: var(--ren-space-3xs);
	}

	/* The trailing part drops under the text once there is no room for both. */
	.ren-list-item > .ren-identity__text {
		flex-basis: 8rem;
	}

	.ren-list-item .ren-identity__name {
		font-size: var(--ren-identity-name);
		font-weight: var(--ren-font-weight-medium);
	}

	.ren-list-item > :global(.ren-identity__glyph) {
		align-self: flex-start;
		block-size: max(
			calc(var(--ren-identity-name) + 0.25rem),
			calc(var(--ren-row-height) - var(--ren-list-pad, var(--ren-space-xs)) * 2)
		);
		color: var(--ren-color-text-muted);
	}

	.ren-list-item:has(.ren-identity__detail) > :global(.ren-identity__glyph) {
		block-size: calc(var(--ren-identity-name) + 0.25rem);
	}

	.ren-list-item > .ren-identity__end {
		margin-inline-start: auto;
	}

	/* Above the stretched target, so what it holds stays pressable. */
	.ren-list-item__above {
		position: relative;
		z-index: 1;
	}

	.ren-list-item--target:not(.ren-list-item--disabled):hover {
		background: var(--ren-color-hover);
	}

	.ren-list-item--selected,
	.ren-list-item--selected.ren-list-item--target:hover {
		padding-inline: var(--ren-space-xs);
		border-radius: var(--ren-radius-control);
		background: var(--ren-tone-soft);
	}

	.ren-list-item--selected .ren-identity__name,
	.ren-list-item--selected > :global(.ren-identity__glyph) {
		color: var(--ren-tone-ink);
	}

	.ren-list-item--disabled {
		opacity: var(--ren-opacity-disabled);
	}

	.ren-list-item--disabled .ren-identity__link {
		cursor: default;
	}
</style>
