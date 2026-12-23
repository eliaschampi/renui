<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		numberDecrease: en.numberDecrease,
		numberIncrease: en.numberIncrease
	};

	function decimals(number: number): number {
		const [coefficient, exponent = '0'] = String(number).split('e');
		return Math.max(
			0,
			(coefficient.split('.')[1]?.length ?? 0) - Number(exponent)
		);
	}
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import Field from '../Field/Field.svelte';
	import Glyph, { MINUS, PLUS } from '../Icon/Glyph.svelte';
	import type { NumberInputProps } from './types';

	let {
		value = $bindable(0),
		min,
		max,
		step = 1,
		label = '',
		placeholder = '',
		color = 'primary',
		error = false,
		hint = '',
		size = 'md',
		disabled = false,
		readonly = false,
		required = false,
		id: idProp,
		'aria-label': ariaLabel,
		'aria-describedby': describedBy,
		class: className,
		onchange,
		onkeydown,
		...rest
	}: NumberInputProps = $props();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const id = $derived(idProp ?? `ren-number-${uid}`);
	const stride = $derived(Number.isFinite(step) && step > 0 ? step : 1);
	const origin = $derived(min ?? 0);
	// toFixed accepts at most 100 digits, including scientific steps.
	const digits = $derived(
		Math.min(Math.max(decimals(stride), decimals(origin)), 100)
	);
	const current = $derived(Number.isFinite(value) ? value : origin);
	const canDecrease = $derived(clamp(current - stride) < current);
	const canIncrease = $derived(clamp(current + stride) > current);

	function clamp(next: number): number {
		const bounded = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next));
		const snapped = Number(
			(origin + Math.round((bounded - origin) / stride) * stride).toFixed(
				digits
			)
		);
		return max !== undefined && snapped > max
			? Number((snapped - stride).toFixed(digits))
			: snapped;
	}

	function stepBy(direction: 1 | -1): void {
		const next = clamp(current + direction * stride);
		if (disabled || readonly || next === value) return;
		value = next;
		onchange?.(next);
	}

	// Native change fires once a typed edit is committed (blur or Enter). An
	// emptied field stays empty so `required` and the form can see it.
	function handleChange(event: Event): void {
		if ((event.currentTarget as HTMLInputElement).value === '') return;
		value = clamp(current);
		onchange?.(value);
	}

	function handleKeydown(
		event: KeyboardEvent & { currentTarget: EventTarget & HTMLInputElement }
	): void {
		onkeydown?.(event);
		if (event.defaultPrevented) return;
		if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
		event.preventDefault();
		stepBy(event.key === 'ArrowUp' ? 1 : -1);
	}
</script>

<Field
	for={id}
	{label}
	{disabled}
	{error}
	{hint}
	{size}
	{color}
	{describedBy}
	class={className}
>
	{#snippet children(field, name)}
		<div class="ren-field__control">
			{@render name()}

			<button
				type="button"
				class="ren-field__button"
				tabindex="-1"
				aria-label={i18n.t.numberDecrease}
				disabled={disabled || readonly || !canDecrease}
				onclick={() => stepBy(-1)}
			>
				<Glyph d={MINUS} />
			</button>

			<input
				{...rest}
				{...field}
				bind:value
				type="number"
				{min}
				{max}
				step={stride}
				{placeholder}
				{disabled}
				{readonly}
				{required}
				class="ren-field__input ren-autofill"
				aria-label={ariaLabel ?? (label ? undefined : placeholder || undefined)}
				onchange={handleChange}
				onkeydown={handleKeydown}
			/>

			<button
				type="button"
				class="ren-field__button"
				tabindex="-1"
				aria-label={i18n.t.numberIncrease}
				disabled={disabled || readonly || !canIncrease}
				onclick={() => stepBy(1)}
			>
				<Glyph d={PLUS} />
			</button>
		</div>
	{/snippet}
</Field>

<style>
	.ren-field__input {
		font-variant-numeric: tabular-nums;
		appearance: textfield;
	}

	.ren-field__input::-webkit-inner-spin-button,
	.ren-field__input::-webkit-outer-spin-button {
		appearance: none;
		margin: 0;
	}

	/* Two keys of paper at the end of the well. On its own, without a name, the
	   number sits between them. */
	.ren-field__button {
		--ren-key: calc(var(--ren-field-height) - var(--ren-space-sm));
		align-self: center;
		inline-size: var(--ren-key);
		block-size: var(--ren-key);
		padding: 0;
		margin-inline-end: var(--ren-space-3xs);
		background: var(--ren-color-lit);
		border-radius: var(--ren-radius-sm);
		box-shadow: var(--ren-shadow-sm);
		color: var(--ren-color-text);
		transition: var(--ren-transition-interactive);
	}

	.ren-field__button:last-child {
		grid-column-start: 4;
		margin-inline-end: calc(var(--ren-space-2xs) + var(--ren-space-3xs));
	}

	.ren-field__control:not(:has(> .ren-field__label)) {
		> .ren-field__input {
			text-align: center;
		}

		> .ren-field__button:first-child {
			grid-column-start: 1;
			margin-inline: calc(var(--ren-space-2xs) + var(--ren-space-3xs)) 0;
		}
	}

	.ren-field__button:active {
		transform: scale(calc(1 - 0.06 * var(--ren-motion-scale)));
	}

	.ren-field__button:disabled {
		background: transparent;
		box-shadow: none;
		color: var(--ren-color-text-light);
		cursor: default;
	}
</style>
