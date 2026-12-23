<script lang="ts">
	import Icon from '../Icon/Icon.svelte';
	import type { ButtonProps } from './types';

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

<style>
	/* Disabled and loading buttons drop pointer events, so the hover and press
	   rules need no guards. */
	.ren-button {
		--ren-icon-size: var(--ren-icon-sm);
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--ren-space-xs);
		max-inline-size: 100%;
		block-size: var(--ren-control-height-md);
		padding: 0 calc(var(--ren-space-md) + var(--ren-space-2xs));
		border: var(--ren-border-width-thin) solid transparent;
		border-radius: var(--ren-radius-control);
		outline-offset: var(--ren-border-width-thick);
		font-size: var(--ren-font-size-sm);
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-tight);
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
		user-select: none;
		transition:
			var(--ren-transition-interactive),
			background-position var(--ren-duration-slow) var(--ren-easing-default);
	}

	.ren-button:is(:disabled, [aria-disabled='true']) {
		pointer-events: none;
	}

	.ren-button:is(:disabled, [aria-disabled='true']):not(.ren-button--loading) {
		opacity: var(--ren-opacity-disabled);
	}

	.ren-button:active {
		transform: scale(var(--ren-interactive-press-scale));
	}

	.ren-button--sm {
		block-size: var(--ren-control-height-sm);
		padding: 0 var(--ren-space-sm);
		gap: var(--ren-space-2xs);
		font-size: var(--ren-font-size-xs);
	}

	.ren-button--lg {
		--ren-icon-size: var(--ren-icon-md);
		block-size: var(--ren-control-height-lg);
		padding: 0 var(--ren-space-lg);
		font-size: var(--ren-font-size-lg);
	}

	.ren-button--xl {
		--ren-icon-size: var(--ren-icon-md);
		block-size: var(--ren-control-height-xl);
		padding: 0 var(--ren-space-xl);
		font-size: var(--ren-font-size-lg);
	}

	/* Square from the size height. */
	.ren-button--icon-only {
		flex-shrink: 0;
		padding: 0;
		aspect-ratio: 1;
	}

	/* The one action of a view carries the beam. It is wider than the button, so
	   under the pointer the light slides back and the color leans to dusk; the text
	   stays over 4.5:1 all along. */
	.ren-button--filled {
		--ren-beam-angle: 105deg;
		--ren-beam-sun: 0%;
		color: var(--ren-control-foreground);
		background: var(--ren-tone-beam) 72% 0 / 200% 100%;
		background-origin: border-box;
		box-shadow:
			inset 0 var(--ren-border-width-thin) 0
				color-mix(in srgb, var(--ren-color-white) 24%, transparent),
			0 var(--ren-space-2xs) var(--ren-space-sm) calc(var(--ren-space-2xs) * -1)
				color-mix(in oklch, var(--ren-control-solid) 45%, transparent);
	}

	.ren-button--filled:hover {
		background-position: 0 0;
		transform: translateY(var(--ren-interactive-lift));
		box-shadow:
			inset 0 var(--ren-border-width-thin) 0
				color-mix(in srgb, var(--ren-color-white) 24%, transparent),
			0 var(--ren-space-xs) var(--ren-space-md) calc(var(--ren-space-2xs) * -1)
				color-mix(in oklch, var(--ren-control-solid) 50%, transparent);
	}

	.ren-button--border:active,
	.ren-button--filled:active {
		transform: scale(var(--ren-interactive-press-scale));
		box-shadow: none;
	}

	/* The rest live on the tone roles: accent on a neutral surface, ink on a soft
	   one; hover and press step soft → strong. */
	.ren-button--border {
		color: var(--ren-control-accent);
		background: var(--ren-color-surface-raised);
		box-shadow: var(--ren-shadow-sm);
		border-color: color-mix(
			in srgb,
			var(--ren-control-accent) 36%,
			var(--ren-color-surface)
		);
	}

	.ren-button--flat {
		color: var(--ren-tone-ink);
		background: var(--ren-tone-soft);
	}

	.ren-button--ghost {
		color: var(--ren-control-accent);
		background: transparent;
	}

	.ren-button--border:hover,
	.ren-button--ghost:hover {
		color: var(--ren-tone-ink);
		background: var(--ren-tone-soft);
	}

	.ren-button--flat:hover,
	.ren-button--border:active,
	.ren-button--flat:active,
	.ren-button--ghost:active {
		background: var(--ren-tone-strong);
	}

	/* Toggle on (or an open disclosure): chosen things take the brand. */
	.ren-button.ren-button[aria-pressed='true']:not(.ren-button--filled),
	:global(details[open]) > .ren-button.ren-button:not(.ren-button--filled) {
		color: var(--ren-tone-ink);
		background: var(--ren-tone-soft);
		border-color: transparent;
	}

	.ren-button.ren-button[aria-pressed='true']:not(.ren-button--filled):hover,
	:global(details[open])
		> .ren-button.ren-button:not(.ren-button--filled):hover {
		background: var(--ren-tone-strong);
	}

	/* A disclosure toggle drops the native marker; the label carries the state. */
	summary.ren-button {
		list-style: none;
	}

	summary.ren-button::-webkit-details-marker {
		display: none;
	}

	/* Spinner (shared recipe) centered over the hidden label. */
	.ren-button__spinner {
		--ren-spinner-size: var(--ren-icon-size);
		position: absolute;
	}

	.ren-button--loading .ren-button__text,
	.ren-button--loading > :global(.ren-icon) {
		opacity: 0;
	}

	.ren-button__text {
		display: inline-flex;
		align-items: center;
		gap: inherit;
		min-inline-size: 0;
	}
</style>
