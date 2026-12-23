<script lang="ts">
	import type { AvatarPickerProps } from './types';

	const uid = $props.id();

	let {
		options,
		value = $bindable(),
		name = `ren-avatar-${uid}`,
		'aria-label': ariaLabel,
		class: className
	}: AvatarPickerProps = $props();
</script>

<div
	class={['ren-avatar-picker', className]}
	role="radiogroup"
	aria-label={ariaLabel}
>
	{#each options as option (option.value)}
		<label class="ren-avatar-picker__option">
			<input
				type="radio"
				{name}
				value={option.value}
				checked={value === option.value}
				onchange={() => (value = option.value)}
				class="ren-sr-only"
			/>
			<img
				src={option.src}
				alt={option.label}
				loading="lazy"
				decoding="async"
			/>
		</label>
	{/each}
</div>

<style>
	.ren-avatar-picker {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--ren-space-md);
	}

	/* The ring stands off the picture, so it reads on any image. */
	.ren-avatar-picker__option {
		position: relative;
		inline-size: var(--ren-space-4xl);
		aspect-ratio: 1;
		border-radius: var(--ren-radius-full);
		outline: var(--ren-border-width-thick) solid transparent;
		outline-offset: var(--ren-border-width-thick);
		cursor: pointer;
		transition:
			outline-color var(--ren-duration-fast) var(--ren-easing-default),
			transform var(--ren-duration-base) var(--ren-easing-spring);
	}

	.ren-avatar-picker__option:hover {
		outline-color: var(--ren-color-border-strong);
	}

	.ren-avatar-picker__option:has(:checked) {
		outline-color: var(--ren-color-primary);
		transform: scale(var(--ren-interactive-zoom-scale));
	}

	.ren-avatar-picker__option:has(:focus-visible) {
		box-shadow: 0 0 0 var(--ren-space-xs)
			color-mix(
				in srgb,
				var(--ren-color-primary) var(--ren-control-focus-ring-strength),
				transparent
			);
	}

	img {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		border-radius: inherit;
		object-fit: cover;
	}
</style>
