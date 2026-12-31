<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { clear: en.clear };

	/** Writes `next` as a person would: bindings, handlers and forms all see it. */
	export function enter(input: HTMLInputElement, next: string): void {
		input.value = next;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		input.dispatchEvent(new Event('change', { bubbles: true }));
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { useRenLocale } from '../../i18n';
	import Field from '../Field/Field.svelte';
	import Glyph, { CROSS } from '../Icon/Glyph.svelte';
	import Icon from '../Icon/Icon.svelte';
	import type { InputProps } from './types';

	let {
		type = 'text',
		value = $bindable(''),
		label = '',
		placeholder = '',
		icon,
		actionIcon,
		actionLabel,
		clearable = false,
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
		onactionclick,
		children: picker,
		...rest
		// Internal: the button and the surface of a field that opens its own picker.
	}: InputProps & { children?: Snippet } = $props();

	let input: HTMLInputElement | undefined = $state();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const id = $derived(idProp ?? `ren-input-${uid}`);
	const showClear = $derived(
		clearable && !disabled && !readonly && value != null && value !== ''
	);

	function clear(): void {
		if (!input) return;
		enter(input, '');
		input.focus();
	}

	function action(event: MouseEvent): void {
		input?.focus();
		onactionclick?.(event);
	}

	export function focus(): void {
		input?.focus();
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
		<div class={['ren-field__control', picker && 'ren-anchor']}>
			{#if icon}
				<Icon {icon} />
			{/if}
			{@render name()}

			<input
				{...rest}
				{...field}
				bind:this={input}
				bind:value
				{type}
				{placeholder}
				{disabled}
				{readonly}
				{required}
				class="ren-field__input ren-autofill"
				aria-label={ariaLabel ?? (label ? undefined : placeholder || undefined)}
			/>

			{#if showClear}
				<button
					type="button"
					class="ren-field__button ren-field__clear"
					aria-label={i18n.t.clear}
					onclick={clear}
				>
					<Glyph d={CROSS} />
				</button>
			{/if}

			{#if actionIcon}
				<button
					type="button"
					class="ren-field__button"
					aria-label={actionLabel}
					{disabled}
					onclick={action}
				>
					<Icon icon={actionIcon} />
				</button>
			{/if}

			{@render picker?.()}
		</div>
	{/snippet}
</Field>

<style>
	/* A native picker (time, date, month…) opens from the end of the well, where
	   Select and DatePicker have their glyph, and clearing sits before it. */
	@supports selector(::-webkit-calendar-picker-indicator) {
		.ren-field__control:not(.ren-anchor):has(
				> :is([type='time'], [type='month'], [type='week'], [type^='date'])
			) {
			padding-inline-end: calc(var(--ren-icon-size) + var(--ren-space-xs));

			&:not(:hover, :focus-within) > :global(.ren-field__clear) {
				display: none;
			}
		}

		.ren-field__input::-webkit-calendar-picker-indicator {
			position: absolute;
			inset: 0 0 0 auto;
			box-sizing: border-box;
			inline-size: calc(
				var(--ren-icon-size) + var(--ren-field-pad-x) + var(--ren-space-xs)
			);
			block-size: auto;
			margin: 0;
			padding: 0;
			background-position: right var(--ren-field-pad-x) center;
			background-size: var(--ren-icon-size);
			background-repeat: no-repeat;
			opacity: 0.6;
			cursor: pointer;
			transition: opacity var(--ren-duration-fast) var(--ren-easing-default);
		}

		.ren-field__input::-webkit-calendar-picker-indicator:hover {
			opacity: 1;
		}

		.ren-anchor > .ren-field__input::-webkit-calendar-picker-indicator {
			display: none;
		}
	}

	.ren-field__input::-webkit-datetime-edit {
		padding: 0;
	}

	.ren-field__input::-webkit-date-and-time-value {
		text-align: start;
	}

	/* The clearable button replaces WebKit's search cancel glyph. */
	.ren-field__input::-webkit-search-cancel-button {
		appearance: none;
	}
</style>
