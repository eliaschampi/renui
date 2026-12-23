<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		clear: en.clear,
		datePlaceholder: en.datePlaceholder,
		dateRangePlaceholder: en.dateRangePlaceholder,
		monthPlaceholder: en.monthPlaceholder,
		monthRangePlaceholder: en.monthRangePlaceholder
	};

	const MEDIUM: Intl.DateTimeFormatOptions = { dateStyle: 'medium' };
	const MONTH: Intl.DateTimeFormatOptions = {
		month: 'long',
		year: 'numeric'
	};
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import '../../styles/floating.css';
	import { useRenLocale } from '../../i18n';
	import { parseDate, parseMonth } from '../../utils/date';
	import { dateFormat } from '../../utils/format';
	import { createOverlay } from '../../utils/overlay.svelte';
	import Calendar from '../Calendar/Calendar.svelte';
	import { FieldLabel, FieldMessage } from '../Field';
	import Glyph, { CALENDAR, CROSS } from '../Icon/Glyph.svelte';
	import type { DatePickerProps } from './types';

	let {
		id: idProp,
		type = 'date',
		value = $bindable(''),
		range = false,
		start = $bindable(''),
		end = $bindable(''),
		min,
		max,
		isDateDisabled,
		weekStart,
		label = '',
		'aria-label': ariaLabel,
		placeholder,
		format,
		name = '',
		size = 'md',
		color = 'primary',
		disabled = false,
		required = false,
		error = false,
		hint = '',
		clearable = !required,
		class: className = '',
		onchange
	}: DatePickerProps = $props();

	let root: HTMLDivElement | undefined = $state();
	let input: HTMLInputElement | undefined = $state();
	let surface: HTMLDivElement | undefined = $state();

	const i18n = useRenLocale(COPY);
	const overlay = createOverlay(() => surface, { inside: () => root });

	const uid = $props.id();
	const inputId = $derived(idProp ?? `ren-date-picker-${uid}`);
	const surfaceId = `ren-date-picker-${uid}-calendar`;
	const messageId = `ren-date-picker-${uid}-message`;

	const open = $derived(overlay.open);
	const resolved = $derived.by(() => {
		const isMonth = type === 'month';
		const shown = dateFormat(i18n.locale, {
			...(format ?? (isMonth ? MONTH : MEDIUM)),
			timeZone: 'UTC'
		});
		const parse = isMonth ? parseMonth : parseDate;
		if (!range) {
			const date = parse(value);
			return date
				? { text: shown.format(date), form: value }
				: { text: '', form: '' };
		}
		const from = parse(start);
		const to = parse(end);
		return from && to
			? { text: shown.formatRange(from, to), form: `${start}/${end}` }
			: { text: '', form: '' };
	});
	const invalid = $derived(Boolean(error));
	const errorText = $derived(typeof error === 'string' ? error : '');
	const placeholderText = $derived(
		placeholder ??
			(type === 'month'
				? range
					? i18n.t.monthRangePlaceholder
					: i18n.t.monthPlaceholder
				: range
					? i18n.t.dateRangePlaceholder
					: i18n.t.datePlaceholder)
	);
	const showClear = $derived(clearable && !!resolved.text && !disabled);

	/** Opens the calendar, or enters it when it is open already. */
	async function enter(): Promise<void> {
		if (disabled) return;
		overlay.show();
		await tick();
		surface
			?.querySelector<HTMLElement>('[role="grid"] [tabindex="0"]')
			?.focus();
	}

	function close(): void {
		overlay.hide();
		input?.focus();
	}

	const toggle = () => (open ? close() : enter());

	$effect(() => {
		if (disabled) overlay.hide();
	});

	function handleChange(...args: [string, string?]): void {
		close();
		onchange?.(...args);
	}

	function clear(): void {
		if (range) {
			start = end = '';
			onchange?.('', '');
		} else {
			value = '';
			onchange?.('');
		}
		input?.focus();
	}

	function handleKeydown(event: KeyboardEvent): void {
		const { key, target } = event;
		if (open && key === 'Escape') close();
		else if (target === input && ['Enter', ' ', 'ArrowDown'].includes(key))
			void enter();
		else return;
		event.preventDefault();
	}
</script>

<div
	bind:this={root}
	class={[
		'ren-field',
		'ren-date-picker',
		`ren-field--${size}`,
		invalid && 'ren-field--invalid',
		disabled && 'ren-field--disabled',
		`ren-tone ren-tone--${invalid ? 'danger' : color}`,
		className
	]}
>
	{#if label}
		<FieldLabel for={inputId} {label} {required} />
	{/if}

	<!-- svelte-ignore a11y_no_static_element_interactions (Keys of the field and its calendar) -->
	<div class="ren-field__control ren-anchor" onkeydown={handleKeydown}>
		{#if name || required}
			<!-- Form proxy, as in Select: `required` needs a validatable input. -->
			<input
				class="ren-sr-only"
				tabindex="-1"
				aria-hidden="true"
				{name}
				value={resolved.form}
				{required}
				{disabled}
				oninvalid={() => input?.focus()}
			/>
		{/if}

		<input
			bind:this={input}
			id={inputId}
			type="text"
			class="ren-field__input"
			readonly
			{disabled}
			placeholder={placeholderText}
			value={resolved.text}
			role="combobox"
			autocomplete="off"
			aria-haspopup="dialog"
			aria-expanded={open}
			aria-controls={surfaceId}
			aria-label={ariaLabel ?? (label ? undefined : placeholderText)}
			aria-required={required || undefined}
			aria-invalid={invalid || undefined}
			aria-describedby={errorText || hint ? messageId : undefined}
			onclick={toggle}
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

		<button
			type="button"
			class="ren-field__button"
			tabindex="-1"
			aria-label={placeholderText}
			{disabled}
			onclick={toggle}
		>
			<Glyph d={CALENDAR} />
		</button>

		<div
			bind:this={surface}
			{...overlay.props}
			id={surfaceId}
			class="ren-floating ren-date-picker__surface ren-scrollbar"
			data-title={label || ariaLabel}
			role="dialog"
			aria-label={label || ariaLabel || placeholderText}
			tabindex="-1"
		>
			{#if overlay.mounted}
				<Calendar
					{type}
					bind:value
					bind:start
					bind:end
					{range}
					{min}
					{max}
					{isDateDisabled}
					{weekStart}
					{color}
					onchange={handleChange}
				/>
			{/if}
		</div>
	</div>

	<FieldMessage id={messageId} error={errorText} {hint} />
</div>

<style>
	.ren-date-picker .ren-field__input {
		cursor: pointer;
		caret-color: transparent;
		user-select: none;
	}

	/* A month is one piece: it flips rather than scrolls. */
	.ren-date-picker__surface {
		max-block-size: none;
		padding: var(--ren-space-sm);
	}
</style>
