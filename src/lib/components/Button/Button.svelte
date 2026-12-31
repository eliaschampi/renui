<script lang="ts">
	import Icon from '../Icon/Icon.svelte';
	import type { ButtonProps } from './types';
	import './Button.css';

	const {
		variant = 'filled',
		color = 'primary',
		size = 'md',
		icon,
		iconAfter = false,
		loading = false,
		disabled = false,
		pressed,
		type = 'button',
		href,
		target,
		rel,
		download,
		summary = false,
		class: className,
		style,
		children,
		...rest
	}: ButtonProps = $props();

	const inert = $derived(disabled || loading);
	const classes = $derived([
		'ren-button',
		`ren-button--${variant}`,
		variant === 'gradient' && 'ren-button--filled',
		`ren-button--${size}`,
		`ren-tone ren-tone--${color}`,
		icon && !children && 'ren-button--icon-only',
		loading && 'ren-button--loading',
		className
	]);
</script>

{#snippet content()}
	{#if loading}
		<span class="ren-spinner ren-button__spinner" aria-hidden="true"></span>
	{/if}
	{#if icon && !iconAfter}
		<Icon {icon} />
	{/if}
	{#if children}
		<span class="ren-button__text">{@render children()}</span>
	{/if}
	{#if icon && iconAfter}
		<Icon {icon} />
	{/if}
{/snippet}

{#if href !== undefined}
	<a
		{...rest}
		class={classes}
		href={inert ? undefined : href}
		target={inert ? undefined : target}
		rel={inert ? undefined : rel}
		download={inert ? undefined : download}
		role={inert ? 'link' : undefined}
		aria-disabled={inert || undefined}
		aria-busy={loading || undefined}
		{style}
	>
		{@render content()}
	</a>
{:else if summary}
	<summary
		{...rest}
		class={classes}
		aria-disabled={inert || undefined}
		aria-busy={loading || undefined}
		{style}
	>
		{@render content()}
	</summary>
{:else}
	<button
		{...rest}
		class={classes}
		{type}
		disabled={inert}
		aria-pressed={pressed}
		aria-busy={loading || undefined}
		{style}
	>
		{@render content()}
	</button>
{/if}
