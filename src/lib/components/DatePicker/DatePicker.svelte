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
	import Field from '../Field/Field.svelte';
	import { formProxy } from '../Field/FormProxy.svelte';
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
		class: className,
		onchange
	}: DatePickerProps = $props();

	let input: HTMLInputElement | undefined = $state();
	let surface: HTMLDivElement | undefined = $state();

	const i18n = useRenLocale(COPY);
	const overlay = createOverlay(() => surface, {
		inside: () => input?.closest('.ren-field')
	});

	const uid = $props.id();
	const inputId = $derived(idProp ?? `ren-date-picker-${uid}`);
	const surfaceId = `ren-date-picker-${uid}-calendar`;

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

<Field
	for={inputId}
	{label}
	{disabled}
	{error}
	{hint}
	{size}
	{color}
	class={className}
>
	{#snippet children(field, title)}
		<!-- svelte-ignore a11y_no_static_element_interactions (Keys of the field and its calendar) -->
		<div class="ren-field__control ren-anchor" onkeydown={handleKeydown}>
			{@render formProxy(name, resolved.form, required, disabled, input)}
			{@render title()}

			<input
				{...field}
				bind:this={input}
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
	{/snippet}
</Field>

<style>
	/* A month is one piece: it flips rather than scrolls. */
	.ren-date-picker__surface {
		--ren-floating-pad: var(--ren-space-sm);
		max-block-size: none;
	}

	/* As a sheet, its title starts where the name of the month does. */
	.ren-date-picker__surface::before {
		padding-inline: calc(var(--ren-space-xs) + var(--ren-floating-pad));
	}
</style>
