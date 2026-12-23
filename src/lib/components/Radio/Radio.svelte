<script lang="ts">
	import '../../styles/choice.css';
	import type { RadioProps } from './types';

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

<style>
	.ren-radio {
		--ren-choice-size: calc(var(--ren-icon-sm) + var(--ren-space-2xs));
	}

	.ren-radio:global(.ren-choice--sm) {
		--ren-choice-size: var(--ren-icon-sm);
	}

	input {
		display: grid;
		place-content: center;
		inline-size: var(--ren-choice-size);
		border-radius: var(--ren-radius-full);
	}

	/* The light narrows to a point as the mark fills. */
	input::before {
		content: '';
		inline-size: calc(var(--ren-choice-size) * 0.4);
		aspect-ratio: 1;
		border-radius: var(--ren-radius-full);
		background: var(--ren-control-foreground);
		opacity: 0;
		scale: 2;
		transition:
			scale var(--ren-duration-base) var(--ren-easing-default),
			opacity var(--ren-duration-fast) var(--ren-easing-default);
	}

	input:checked {
		background: var(--ren-control-solid);
		border-color: var(--ren-control-solid);
	}

	input:checked::before {
		opacity: 1;
		scale: 1;
	}

	/* A well per option: names line up on the left, marks on the right, and the
	   chosen one is lit. */
	.ren-radio-option {
		justify-content: space-between;
		gap: var(--ren-space-md);
		inline-size: 100%;
		padding: var(--ren-space-sm) var(--ren-space-md);
		background: var(--ren-color-surface-inset);
		border: var(--ren-border-width-thin) solid var(--ren-color-edge);
		border-radius: var(--ren-radius-option);
		transition: var(--ren-transition-control);
	}

	.ren-radio-option > input {
		order: 1;
	}

	.ren-radio-option:hover:not(:has(> :disabled)) {
		background: var(--ren-color-background-secondary);
	}

	.ren-radio-option:has(> :checked):has(> :checked) {
		background: var(--ren-tone-soft);
	}

	.ren-radio-option .ren-choice__label {
		font-weight: var(--ren-font-weight-medium);
	}

	.ren-radio__description {
		display: block;
		margin-block-start: var(--ren-space-3xs);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-snug);
		font-weight: var(--ren-font-weight-normal);
	}

	/* The list the page wraps its options in. */
	:global(.ren-radio-option-list) {
		display: grid;
		gap: var(--ren-space-xs);
		inline-size: 100%;
	}

	:global(.ren-radio-option-list--gap-2xs) {
		gap: var(--ren-space-2xs);
	}
</style>
