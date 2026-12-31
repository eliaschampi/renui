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

<style>
	/* Disabled and loading buttons drop pointer events, so the hover and press
	   rules need no guards. What is off is a well with a faded word. */
	.ren-button {
		--ren-icon-size: var(--ren-icon-sm);
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--ren-space-xs);
		max-inline-size: 100%;
		block-size: var(--ren-button-height, var(--ren-control-height-md));
		padding: 0 calc(var(--ren-space-md) + var(--ren-space-2xs));
		border: var(--ren-border-width-thin) solid transparent;
		border-radius: var(--ren-radius-control);
		outline-offset: var(--ren-border-width-thick);
		font-size: var(--ren-font-size-base);
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-tight);
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
		user-select: none;
		transition: var(--ren-transition-interactive);
	}

	.ren-button:is(:disabled, [aria-disabled='true']) {
		pointer-events: none;
	}

	.ren-button:active {
		transform: scale(var(--ren-interactive-press-scale));
	}

	.ren-button--sm {
		block-size: var(--ren-control-height-sm);
		padding: 0 calc(var(--ren-space-sm) + var(--ren-space-3xs));
		gap: calc(var(--ren-space-2xs) + var(--ren-space-3xs));
		border-radius: var(--ren-radius-base);
		font-size: var(--ren-font-size-sm);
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

	/* The one action of a view is the only thing that gives light of its own; under
	   the pointer it gives more. The fill never changes, nor does its contrast. */
	.ren-button--filled {
		color: var(--ren-control-foreground);
		background: var(--ren-control-solid);
		box-shadow: var(--ren-tone-glow);
	}

	.ren-button--filled:hover {
		transform: translateY(var(--ren-interactive-lift));
		box-shadow:
			inset 0 1px 0 color-mix(in srgb, var(--ren-color-white) 30%, transparent),
			0 var(--ren-space-xs) var(--ren-space-lg) calc(var(--ren-space-xs) * -1)
				color-mix(in srgb, var(--ren-control-solid) 90%, transparent);
	}

	.ren-button--filled:active {
		transform: scale(var(--ren-interactive-press-scale));
		box-shadow: none;
	}

	/* Filled, with the light on its top corner. The other corner goes away from the
	   word, to black under a white one and to white under an ink, so the contrast
	   is never less than that of the solid. */
	.ren-button--gradient {
		background: linear-gradient(
				145deg,
				var(--ren-control-solid),
				color-mix(
					in oklab,
					var(--ren-control-solid) 76%,
					oklch(
						from var(--ren-control-foreground) clamp(0, (0.5 - l) * 1e4, 1) 0 0
					)
				)
			)
			border-box;
	}

	/* The rest live on the tone roles: ink on a key, on a soft fill or on nothing;
	   hover and press step soft → strong. */
	.ren-button--border {
		color: var(--ren-tone-ink);
		background: var(--ren-key-bg);
		border-color: var(--ren-color-edge);
		box-shadow: var(--ren-key-shadow);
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

	.ren-button--border:active {
		box-shadow: none;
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

	/* The system paints over every ground: what is on takes its highlight. */
	@media (forced-colors: active) {
		.ren-button.ren-button[aria-pressed='true']:enabled:enabled {
			forced-color-adjust: none;
			color: HighlightText;
			background: Highlight;
			border-color: Highlight;
		}
	}

	.ren-button.ren-button:is(:disabled, [aria-disabled='true']):not(
			.ren-button--loading
		) {
		color: var(--ren-color-text-light);
		box-shadow: none;

		&:not(.ren-button--ghost) {
			background: var(--ren-color-surface-inset);
		}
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
