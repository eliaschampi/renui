<script lang="ts">
	import '../../styles/identity.css';
	import Icon from '../Icon/Icon.svelte';
	import IconTile from '../IconTile/IconTile.svelte';
	import type { CardProps } from './types';

	const {
		title,
		eyebrow,
		description,
		icon,
		color = 'primary',
		lit = false,
		level = 3,
		actions,
		href,
		target,
		rel,
		onclick,
		selected,
		image,
		imageAlt = '',
		imageHeight,
		media,
		header,
		children,
		footer,
		spaced = true,
		'aria-label': ariaLabel,
		class: className,
		style
	}: CardProps = $props();

	const uid = $props.id();
	const contentId = `ren-card-${uid}-content`;
	const interactive = $derived(href !== undefined || Boolean(onclick));
	const inTitle = $derived(Boolean(title) && !header);
</script>

<!-- The title is the target when there is one; otherwise the content names it. -->
{#snippet link(text?: string)}
	{@const leads = href !== undefined}
	<svelte:element
		this={leads ? 'a' : 'button'}
		{...leads
			? {
					href,
					target,
					rel: target === '_blank' ? (rel ?? 'noopener noreferrer') : rel,
					'aria-current': selected || undefined
				}
			: { type: 'button', 'aria-pressed': selected }}
		class="ren-identity__link"
		aria-label={ariaLabel}
		aria-labelledby={text || ariaLabel ? undefined : contentId}
		{onclick}>{text}</svelte:element
	>
{/snippet}

<div
	class={[
		'ren-card',
		interactive && 'ren-card--interactive',
		selected && 'ren-card--selected',
		lit && 'ren-card--lit',
		(lit || selected) && `ren-tone ren-tone--${selected ? 'primary' : color}`,
		className
	]}
	{style}
	style:--ren-card-image-height={imageHeight && `${imageHeight}px`}
	aria-current={(selected && !interactive) || undefined}
>
	{#if media || image}
		<div class="ren-card__media">
			{#if media}
				{@render media()}
			{:else}
				<img src={image} alt={imageAlt} loading="lazy" decoding="async" />
			{/if}
		</div>
	{/if}

	{#if header}
		<div class="ren-card__header">{@render header()}</div>
	{:else if title}
		<div
			class="ren-card__header ren-identity ren-identity--xl ren-tone ren-tone--{color}"
		>
			{#if icon && interactive}
				<IconTile {icon} {color} />
			{:else if icon}
				<Icon {icon} class="ren-identity__glyph" />
			{/if}
			<hgroup class="ren-identity__text">
				{#if eyebrow}<p class="ren-identity__detail">{eyebrow}</p>{/if}
				<svelte:element this={`h${level}`} class="ren-identity__name">
					{#if interactive}{@render link(title)}{:else}{title}{/if}
				</svelte:element>
				{#if description}<p class="ren-identity__detail">{description}</p>{/if}
			</hgroup>
			{#if actions}
				<div class="ren-identity__end ren-card__above">{@render actions()}</div>
			{/if}
		</div>
	{/if}

	{#if children}
		<div
			id={interactive && !inTitle ? contentId : undefined}
			class={['ren-card__content', spaced && 'ren-card__content--spaced']}
		>
			{@render children()}
		</div>
	{/if}

	{#if interactive && !inTitle}{@render link()}{/if}

	{#if footer}
		<div class="ren-card__footer ren-card__above">{@render footer()}</div>
	{/if}
</div>

<style>
	.ren-card {
		--ren-identity-corner: calc(
			var(--ren-surface-radius-local, var(--ren-surface-radius)) -
				var(--ren-border-width-thin)
		);
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		inline-size: 100%;
		min-inline-size: 0;
		overflow: hidden;
		transition: var(--ren-transition-interactive);
	}

	/* Sections share one inset and never pad twice between them. */
	.ren-card__header,
	.ren-card__content,
	.ren-card__footer {
		position: relative;
		padding: var(--ren-surface-pad);
	}

	.ren-card__header + .ren-card__content,
	.ren-card__header + .ren-card__footer,
	.ren-card__content + .ren-card__footer {
		padding-block-start: 0;
	}

	.ren-card__content {
		flex: 1;
		min-inline-size: 0;
	}

	.ren-card__content--spaced {
		display: flex;
		flex-direction: column;
		gap: var(--ren-space-md);
	}

	/* Equal-height media cards keep their body aligned below variable titles. */
	.ren-card__media + .ren-card__header + .ren-card__content {
		flex: none;
		margin-block-start: auto;
	}

	/* A picture reaches the very edge. */
	.ren-card:has(> .ren-card__media) {
		--ren-surface-border: 0;
	}

	.ren-card__media {
		--ren-image-radius: 0;
		position: relative;
		flex-shrink: 0;
		block-size: var(--ren-card-image-height, var(--ren-card-media-height));
		overflow: hidden;
		background: var(--ren-color-background-secondary);
	}

	.ren-card__media > img,
	.ren-card__media > :global(.ren-image) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}

	.ren-card__media :global(img) {
		transition: scale var(--ren-duration-slow) var(--ren-easing-default);
	}

	/* A target rises to meet the pointer; what it holds answers with it. */
	.ren-card--interactive {
		cursor: pointer;
	}

	.ren-card--interactive .ren-card__header,
	.ren-card--interactive .ren-card__content {
		position: static;
	}

	.ren-card--interactive .ren-card__above,
	.ren-card--interactive
		.ren-card__content
		:global(:is(a, button, input, select, textarea, label, summary)) {
		position: relative;
		z-index: 1;
	}

	.ren-card--interactive:has(:global(.ren-identity__link:focus-visible)) {
		--ren-surface-hover: 1;
	}

	@media (hover: hover) {
		.ren-card--interactive:hover {
			--ren-surface-hover: 1;
			--ren-surface-shadow: var(--ren-shadow-lg);
			transform: translateY(calc(var(--ren-interactive-lift) * 2));
		}

		.ren-card--interactive:hover > .ren-card__media :global(img) {
			scale: var(--ren-interactive-zoom-scale);
		}
	}

	.ren-card--interactive:active {
		--ren-surface-shadow: var(--ren-shadow-sm);
		transform: none;
	}

	/* The one that matters takes the light of its tone, from the top corner,
	   instead of a shadow; a soft tone on that light steps to the strong one. */
	.ren-card--lit,
	.ren-card--selected {
		--ren-surface-bg: var(--ren-tone-soft);

		> * {
			--ren-tone-soft-lc: var(--ren-tone-strong-lc);
		}
	}

	.ren-card--lit {
		--ren-surface-bg: linear-gradient(
			145deg,
			var(--ren-tone-soft),
			color-mix(in oklab, var(--ren-tone-soft) 36%, var(--ren-color-surface))
		);
		--ren-surface-shadow: none;
	}

	/* The chosen one shines past its edge, also around a picture. */
	.ren-card--selected {
		outline: var(--ren-space-2xs) solid var(--ren-tone-strong);
	}
</style>
