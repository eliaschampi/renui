<script module lang="ts">
	import * as en from '../../i18n/en';
	import type { SelectValue } from './types';

	const COPY = {
		selectPlaceholder: en.selectPlaceholder,
		selectEmpty: en.selectEmpty,
		selectLoading: en.selectLoading,
		selectClear: en.selectClear,
		selectOpen: en.selectOpen,
		selectClose: en.selectClose
	};

	interface NormalizedOption {
		value: SelectValue | null;
		label: string;
		disabled: boolean;
		key: number;
	}

	/** Typing "jose" finds "José". */
	const fold = (text: string): string =>
		text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

	/** Structural equality for primitive and plain-object values. */
	function isEqual(
		a: unknown,
		b: unknown,
		seen?: WeakMap<object, unknown>
	): boolean {
		if (Object.is(a, b)) return true;
		if (!a || !b || typeof a !== 'object' || typeof b !== 'object')
			return false;
		seen ??= new WeakMap();
		if (seen.has(a)) return seen.get(a) === b;
		seen.set(a, b);
		if (Array.isArray(a) || Array.isArray(b)) {
			return (
				Array.isArray(a) &&
				Array.isArray(b) &&
				a.length === b.length &&
				a.every((entry, index) => isEqual(entry, b[index], seen))
			);
		}
		const proto = Object.getPrototypeOf(a);
		if (proto !== Object.getPrototypeOf(b)) return false;
		if (proto !== Object.prototype && proto !== null) return false;
		const keys = Object.keys(a);
		return (
			keys.length === Object.keys(b).length &&
			keys.every(
				(key) =>
					Object.hasOwn(b, key) &&
					isEqual(
						(a as Record<string, unknown>)[key],
						(b as Record<string, unknown>)[key],
						seen
					)
			)
		);
	}
</script>

<script lang="ts">
	import { tick, untrack } from 'svelte';
	import '../../styles/floating.css';
	import '../../styles/option.css';
	import { useRenLocale } from '../../i18n';
	import { createOverlay } from '../../utils/overlay.svelte';
	import { rovingIndex } from '../../utils/roving';
	import { FieldLabel, FieldMessage } from '../Field';
	import Glyph, { CHECK, CHEVRON_DOWN, CROSS } from '../Icon/Glyph.svelte';
	import type { SelectProps } from './types';

	let {
		id: idProp,
		value = $bindable(null),
		options = [],
		placeholder,
		label = '',
		name = '',
		'aria-label': ariaLabel,
		size = 'md',
		color = 'primary',
		disabled = false,
		required = false,
		searchable = false,
		searchMode = 'client',
		error = false,
		hint = '',
		noDataText,
		width = '100%',
		clearable = !required,
		loading = false,
		class: className = '',
		onchange,
		onopen,
		onclose,
		onsearch
	}: SelectProps = $props();

	let root: HTMLDivElement | undefined = $state();
	let input: HTMLInputElement | undefined = $state();
	let listbox: HTMLDivElement | undefined = $state();
	let focusedIndex = $state(-1);
	let filterText = $state<string | null>(null);

	const i18n = useRenLocale(COPY);
	const overlay = createOverlay(() => listbox, {
		inside: () => root,
		onopen: () => onopen?.(),
		onclose: () => onclose?.()
	});

	const uid = $props.id();
	const inputId = $derived(idProp ?? `ren-select-${uid}`);
	const listboxId = `ren-select-${uid}-listbox`;
	const messageId = `ren-select-${uid}-message`;
	const optionId = (index: number) => `${listboxId}-${index}`;

	const normalized = $derived(
		options.map((option, key): NormalizedOption => {
			if (typeof option !== 'object') {
				return { value: option, label: String(option), disabled: false, key };
			}
			return {
				value: option.value ?? null,
				label: String(option.label ?? option.value ?? ''),
				disabled: Boolean(option.disabled),
				key
			};
		})
	);

	const selected = $derived(
		normalized.find((opt) => isEqual(opt.value, value))
	);
	const selectedLabel = $derived(selected?.label ?? '');
	const open = $derived(overlay.open);
	const visible = $derived.by(() => {
		if (!filterText || searchMode === 'server') return normalized;
		const query = fold(filterText);
		return normalized.filter((opt) => fold(opt.label).includes(query));
	});
	const navigable = $derived(
		visible.flatMap((opt, index) => (opt.disabled ? [] : [index]))
	);
	const showClear = $derived(
		clearable && value != null && value !== '' && !disabled && !loading
	);
	const formValue = $derived.by(() => {
		if (value == null) return '';
		if (typeof value !== 'object') return String(value);
		try {
			return JSON.stringify(value);
		} catch {
			return '';
		}
	});
	const invalid = $derived(Boolean(error));
	const errorText = $derived(typeof error === 'string' ? error : '');
	const placeholderText = $derived(placeholder ?? i18n.t.selectPlaceholder);

	// What was typed stays until the next opening: the list fades out as it was.
	function openList(direction?: 1 | -1): void {
		if (disabled || open) return;
		filterText = null;
		const current = selected ? visible.indexOf(selected) : -1;
		focusedIndex =
			current >= 0
				? current
				: direction
					? (navigable.at(direction > 0 ? 0 : -1) ?? -1)
					: -1;
		overlay.show();
	}

	function choose(option: NormalizedOption): void {
		if (option.disabled || loading) return;
		value = option.value;
		onchange?.(option.value);
		overlay.hide();
	}

	function clearValue(): void {
		value = null;
		onchange?.(null);
		filterText = null;
		input?.focus();
	}

	const optionEl = (index: number) =>
		listbox?.querySelector<HTMLElement>(`#${CSS.escape(optionId(index))}`);

	async function focusOption(index: number): Promise<void> {
		focusedIndex = index;
		await tick();
		optionEl(index)?.scrollIntoView({ block: 'nearest' });
	}

	let typed = '';
	let typedAt = 0;

	/** As in a native select, letters jump to the next option they start. */
	function typeahead({ key, timeStamp }: KeyboardEvent): void {
		typed = timeStamp - typedAt < 600 ? typed + fold(key) : fold(key);
		typedAt = timeStamp;
		const from = focusedIndex + (typed.length > 1 ? 0 : 1);
		const starts = (index: number) =>
			fold(visible[index].label).startsWith(typed);
		const match =
			navigable.find((index) => index >= from && starts(index)) ??
			navigable.find(starts);
		if (match !== undefined) void focusOption(match);
	}

	function handleKeydown(event: KeyboardEvent): void {
		switch (event.key) {
			case ' ':
				// Space types in a searchable field; it opens a select-only one.
				if (searchable) break;
			// fallthrough
			case 'Enter':
				event.preventDefault();
				if (!open) openList();
				else if (visible[focusedIndex]) choose(visible[focusedIndex]);
				break;
			case 'Escape':
				if (open) event.preventDefault();
				overlay.hide();
				break;
			case 'Tab':
				overlay.hide();
				break;
			default: {
				const arrow = event.key === 'ArrowDown' || event.key === 'ArrowUp';
				if (arrow) event.preventDefault();
				const letter =
					!searchable &&
					event.key.length === 1 &&
					!event.ctrlKey &&
					!event.metaKey &&
					!event.altKey;
				if (!open) {
					if (arrow) openList(event.key === 'ArrowDown' ? 1 : -1);
					if (!letter) break;
					openList();
				}
				if (letter) {
					typeahead(event);
					break;
				}
				// Let Home/End move the caret inside a searchable text input.
				if (searchable && (event.key === 'Home' || event.key === 'End')) break;
				const at = rovingIndex(
					event,
					navigable.indexOf(focusedIndex),
					navigable.length,
					true
				);
				if (at === undefined) break;
				event.preventDefault();
				void focusOption(navigable[at]);
			}
		}
	}

	function handleInput(event: Event): void {
		if (!searchable) return;
		openList();
		filterText = (event.currentTarget as HTMLInputElement).value;
		focusedIndex = -1;
		onsearch?.(filterText);
	}

	function handleInputClick(): void {
		if (!open) openList();
		else if (!searchable) overlay.hide();
	}

	function handleTrigger(): void {
		if (open) overlay.hide();
		else openList();
		input?.focus();
	}

	// A long list opens centered on its selection; scrolling only the listbox
	// never moves the page.
	$effect(() => {
		if (!open || !listbox) return;
		const option = untrack(() => optionEl(focusedIndex));
		if (option)
			listbox.scrollTop =
				option.offsetTop - (listbox.clientHeight - option.offsetHeight) / 2;
	});

	$effect(() => {
		if (disabled) overlay.hide();
	});

	// A phone's keyboard covers the page without resizing it, and CSS cannot
	// tell: the list needs to know where it starts.
	$effect(() => {
		const viewport = window.visualViewport;
		if (!open || !searchable || !viewport) return;
		const measure = (): void =>
			listbox?.style.setProperty(
				'--ren-keyboard',
				`${document.documentElement.clientHeight - viewport.offsetTop - viewport.height}px`
			);
		measure();
		viewport.addEventListener('resize', measure);
		viewport.addEventListener('scroll', measure);
		return () => {
			viewport.removeEventListener('resize', measure);
			viewport.removeEventListener('scroll', measure);
		};
	});
</script>

<div
	bind:this={root}
	class={[
		'ren-field',
		'ren-select',
		`ren-field--${size}`,
		open && 'ren-select--open',
		invalid && 'ren-field--invalid',
		disabled && 'ren-field--disabled',
		`ren-tone ren-tone--${invalid ? 'danger' : color}`,
		className
	]}
	style:width
>
	{#if label}
		<FieldLabel for={inputId} {label} {required} />
	{/if}

	<div class="ren-field__control ren-anchor">
		{#if name || required}
			<!-- Form proxy: a hidden input cannot be validated, so `required`
			     uses a visually hidden one that sends focus to the combobox. -->
			<input
				class="ren-sr-only"
				tabindex="-1"
				aria-hidden="true"
				{name}
				value={formValue}
				{required}
				{disabled}
				oninvalid={() => input?.focus()}
			/>
		{/if}

		<input
			bind:this={input}
			id={inputId}
			type="text"
			class="ren-field__input ren-autofill"
			readonly={!searchable}
			{disabled}
			placeholder={placeholderText}
			value={(open ? filterText : null) ?? selectedLabel}
			role="combobox"
			autocomplete="off"
			aria-expanded={open}
			aria-controls={listboxId}
			aria-haspopup="listbox"
			aria-autocomplete={searchable ? 'list' : 'none'}
			aria-activedescendant={open && visible[focusedIndex]
				? optionId(focusedIndex)
				: undefined}
			aria-label={ariaLabel ?? (label ? undefined : placeholderText)}
			aria-required={required || undefined}
			aria-invalid={invalid || undefined}
			aria-describedby={errorText || hint ? messageId : undefined}
			aria-busy={loading || undefined}
			onclick={handleInputClick}
			onkeydown={handleKeydown}
			oninput={handleInput}
		/>

		{#if showClear}
			<button
				type="button"
				class="ren-field__button ren-field__clear"
				aria-label={i18n.t.selectClear}
				onclick={clearValue}
			>
				<Glyph d={CROSS} />
			</button>
		{/if}

		{#if loading}
			<span class="ren-spinner ren-select__spinner" aria-hidden="true"></span>
		{:else}
			<button
				type="button"
				class="ren-field__button ren-select__arrow"
				tabindex="-1"
				{disabled}
				aria-label={open ? i18n.t.selectClose : i18n.t.selectOpen}
				onclick={handleTrigger}
			>
				<Glyph d={CHEVRON_DOWN} />
			</button>
		{/if}

		<div
			bind:this={listbox}
			{...overlay.props}
			id={listboxId}
			class={[
				'ren-floating ren-scrollbar ren-select__listbox',
				searchable && 'ren-select__listbox--typed'
			]}
			data-title={label || ariaLabel}
			role={loading || visible.length === 0 ? 'status' : 'listbox'}
			aria-label={ariaLabel || label || placeholderText}
			aria-busy={loading || undefined}
			onmousedown={(event) => event.preventDefault()}
		>
			{#if !overlay.mounted}
				<!-- Closed: nothing to render -->
			{:else if loading}
				<div class="ren-select__empty">
					<span class="ren-spinner ren-select__spinner" aria-hidden="true"
					></span>
					{i18n.t.selectLoading}
				</div>
			{:else}
				{#each visible as option, index (option.key)}
					{@const isSelected = option.key === selected?.key}
					<!-- The combobox keeps the focus (mousedown is prevented). -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<div
						id={optionId(index)}
						class={[
							'ren-option',
							focusedIndex === index && 'ren-option--active'
						]}
						role="option"
						tabindex="-1"
						aria-selected={isSelected}
						aria-disabled={option.disabled || undefined}
						onclick={() => choose(option)}
						onpointermove={() => (focusedIndex = index)}
					>
						<span class="ren-option__label">{option.label}</span>
						{#if isSelected}<Glyph d={CHECK} />{/if}
					</div>
				{:else}
					<div class="ren-select__empty">
						{noDataText ?? i18n.t.selectEmpty}
					</div>
				{/each}
			{/if}
		</div>
	</div>

	<FieldMessage id={messageId} error={errorText} {hint} />
</div>

<style>
	.ren-select .ren-field__control {
		cursor: pointer;
	}

	.ren-select .ren-field__input[readonly] {
		cursor: pointer;
		caret-color: transparent;
		user-select: none;
	}

	.ren-select__arrow :global(.ren-icon) {
		transition: transform var(--ren-duration-fast) var(--ren-easing-default);
	}

	.ren-select--open .ren-select__arrow :global(.ren-icon) {
		transform: rotate(180deg);
	}

	.ren-select__spinner {
		--ren-spinner-size: var(--ren-icon-size);
		margin-inline-end: var(--ren-field-pad-x);
	}

	.ren-select__listbox {
		min-inline-size: anchor-size(inline, 0px);
	}

	/* People read what they type, so on a phone this list stays by its field and
	   ends where the keyboard starts. */
	@media (pointer: coarse) and (max-width: 40rem) {
		.ren-select--open {
			pointer-events: auto;
		}

		.ren-select__listbox--typed {
			inset: 0 0 var(--ren-keyboard, 0px);
			max-block-size: var(--ren-max-width-sm);
			margin: var(--ren-floating-gap) 0 var(--ren-floating-edge);
			translate: none;
			position-anchor: --ren-anchor;
			position-area: block-end span-inline-end;
			position-try-fallbacks: --ren-fit, --ren-select-above;
		}

		.ren-select__listbox--typed::before,
		.ren-select__listbox--typed::backdrop {
			display: none;
		}
	}

	@position-try --ren-select-above {
		inset: 0;
		max-block-size: calc(100% - 0.75rem);
		position-area: block-start span-inline-end;
	}

	.ren-select__empty {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--ren-space-sm);
		padding: var(--ren-space-lg) var(--ren-space-md);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-snug);
		color: var(--ren-color-text-muted);
	}
</style>
