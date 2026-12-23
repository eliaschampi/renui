<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { clear: en.clear };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import { FieldLabel, FieldMessage } from '../Field';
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
		class: className = '',
		onactionclick,
		...rest
	}: InputProps = $props();

	let input: HTMLInputElement | undefined = $state();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const id = $derived(idProp ?? `ren-input-${uid}`);
	const messageId = $derived(`${id}-message`);
	const invalid = $derived(Boolean(error));
	const errorText = $derived(typeof error === 'string' ? error : '');
	const description = $derived(
		[describedBy, errorText || hint ? messageId : undefined]
			.filter(Boolean)
			.join(' ') || undefined
	);
	const showClear = $derived(
		clearable && !disabled && !readonly && value != null && value !== ''
	);

	function clear(): void {
		if (!input) return;
		// Native input + change events so bindings, handlers and forms all observe it.
		input.value = '';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		input.dispatchEvent(new Event('change', { bubbles: true }));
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

<div
	class={[
		'ren-field',
		'ren-input-container',
		`ren-field--${size}`,
		invalid && 'ren-field--invalid',
		disabled && 'ren-field--disabled',
		`ren-tone ren-tone--${invalid ? 'danger' : color}`,
		className
	]}
>
	{#if label}
		<FieldLabel for={id} {label} {required} />
	{/if}

	<div class="ren-field__control">
		{#if icon}
			<Icon {icon} />
		{/if}

		<input
			{...rest}
			bind:this={input}
			bind:value
			{id}
			{type}
			{placeholder}
			{disabled}
			{readonly}
			{required}
			class="ren-field__input ren-autofill"
			aria-label={ariaLabel ?? (label ? undefined : placeholder || undefined)}
			aria-invalid={invalid || undefined}
			aria-describedby={description}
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
	</div>

	<FieldMessage id={messageId} error={errorText} {hint} />
</div>

<style>
	/* A native picker (time, date, month…) opens from the end of the shell, where
	   Select and DatePicker have their glyph, and clearing sits before it. */
	@supports selector(::-webkit-calendar-picker-indicator) {
		.ren-field__control:has(
			> :is([type='time'], [type='month'], [type='week'], [type^='date'])
		) {
			padding-inline-end: calc(
				var(--ren-field-height) - var(--ren-space-3xs) -
					var(--ren-field-pad-x) * 0.5
			);
		}

		.ren-field__input::-webkit-calendar-picker-indicator {
			position: absolute;
			inset: 0 0 0 auto;
			box-sizing: border-box;
			inline-size: calc(var(--ren-field-height) - var(--ren-space-3xs));
			block-size: auto;
			margin: 0;
			padding: 0;
			background-position: center;
			background-size: var(--ren-icon-size);
			background-repeat: no-repeat;
			opacity: 0.6;
			cursor: pointer;
			transition: opacity var(--ren-duration-fast) var(--ren-easing-default);
		}

		.ren-field__input::-webkit-calendar-picker-indicator:hover {
			opacity: 1;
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
