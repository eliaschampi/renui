<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { imageError: en.imageError };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import type { ImageProps } from './types';
	import './Image.css';

	const {
		src,
		alt = '',
		width,
		height,
		srcset,
		sizes,
		ratio,
		fit = 'cover',
		radius = 'lg',
		loading = 'lazy',
		fetchpriority,
		zoom = false,
		errorLabel,
		class: className,
		onload,
		onerror
	}: ImageProps = $props();

	const i18n = useRenLocale(COPY);

	// Keyed by URL so a new `src` starts fresh without an effect.
	let failedSrc = $state('');
</script>

<div
	class={[
		'ren-image',
		ratio && 'ren-image--ratio',
		fit === 'contain' && 'ren-image--contain',
		zoom && 'ren-image--zoom',
		className
	]}
	style:--ren-image-radius={radius === 'lg'
		? undefined
		: radius === 'none'
			? '0'
			: `var(--ren-radius-${radius})`}
	style:aspect-ratio={ratio ??
		(width && height ? `${width} / ${height}` : undefined)}
	style:inline-size={width && !ratio ? `${width}px` : undefined}
	style:block-size={height && !width && !ratio ? `${height}px` : undefined}
>
	{#if failedSrc === src}
		<div
			class="ren-image__error"
			role={alt ? 'img' : undefined}
			aria-label={alt || undefined}
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<rect x="3" y="3" width="18" height="18" rx="2" />
				<circle cx="9" cy="9" r="2" />
				<path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
				<path d="m3 3 18 18" />
			</svg>
			<span>{errorLabel ?? i18n.t.imageError}</span>
		</div>
	{:else}
		<img
			class="ren-image__picture"
			{src}
			{alt}
			{srcset}
			{sizes}
			{width}
			{height}
			{loading}
			{fetchpriority}
			decoding="async"
			{onload}
			onerror={(event) => {
				failedSrc = src;
				onerror?.(event);
			}}
		/>
	{/if}
</div>
