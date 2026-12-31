<script lang="ts">
	import '../../styles/identity.css';
	import Icon from '../Icon/Icon.svelte';
	import IconTile from '../IconTile/IconTile.svelte';
	import type { CardProps } from './types';
	import './Card.css';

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
	{const leads = $derived(href !== undefined)}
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
		{onclick}
	>
		{text}
	</svelte:element>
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
				<img
					class="ren-card__picture"
					src={image}
					alt={imageAlt}
					loading="lazy"
					decoding="async"
				/>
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
				<div class="ren-identity__end">{@render actions()}</div>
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
		<div class="ren-card__footer">{@render footer()}</div>
	{/if}
</div>
