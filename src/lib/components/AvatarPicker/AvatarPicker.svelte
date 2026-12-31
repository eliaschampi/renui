<script lang="ts">
	import type { AvatarPickerProps } from './types';
	import './AvatarPicker.css';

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
