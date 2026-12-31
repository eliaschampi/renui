<script lang="ts">
	import '../../styles/choice.css';
	import type { RadioProps } from './types';
	import './Radio.css';

	let {
		group = $bindable(),
		value,
		label = '',
		description = '',
		option = false,
		busy = false,
		id,
		name,
		size = 'md',
		color = 'primary',
		disabled = false,
		required = false,
		class: className,
		children,
		onchange,
		'aria-label': ariaLabel
	}: RadioProps = $props();

	const uid = $props.id();
	const labelId = `ren-radio-${uid}-label`;
	const descriptionId = `ren-radio-${uid}-description`;
	const checked = $derived(group === value);

	function handleChange(event: Event): void {
		group = value;
		onchange?.(value, event);
	}
</script>

<label
	class={[
		'ren-choice ren-radio',
		`ren-choice--${size}`,
		(option || description) && 'ren-radio-option',
		`ren-tone ren-tone--${color}`,
		className
	]}
	aria-busy={busy || undefined}
>
	<input
		type="radio"
		class="ren-choice__mark"
		{id}
		{name}
		{value}
		{checked}
		disabled={disabled || busy}
		{required}
		aria-label={ariaLabel}
		aria-labelledby={description && !ariaLabel && (label || children)
			? labelId
			: undefined}
		aria-describedby={description ? descriptionId : undefined}
		onchange={handleChange}
	/>
	{#if label || children || description}
		<span class="ren-choice__label">
			<span id={labelId}>
				{#if children}{@render children()}{:else}{label}{/if}
			</span>
			{#if description}
				<span id={descriptionId} class="ren-radio__description"
					>{description}</span
				>
			{/if}
		</span>
	{/if}
</label>
