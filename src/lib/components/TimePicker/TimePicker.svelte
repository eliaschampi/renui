<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { timePlaceholder: en.timePlaceholder };

	// Everything below counts in minutes since midnight.
	const DAY = 24 * 60;
	const HALF = DAY / 2;
	const HOUR = 60;

	const two = (part: number) => String(part).padStart(2, '0');
	const write = (at: number) =>
		`${two(Math.floor(at / HOUR))}:${two(at % HOUR)}`;
	const read = (time: string) =>
		Number(time.slice(0, 2)) * HOUR + Number(time.slice(3, 5));

	/** Where the hour or the half of the day that `at` belongs to begins. */
	const start = (at: number, span: number) => at - (at % span);

	const nearest = (times: number[], to: number) =>
		times.reduce(
			(best, at) => (Math.abs(at - to) < Math.abs(best - to) ? at : best),
			times[0]
		);
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import { on } from 'svelte/events';
	import '../../styles/fade.css';
	import '../../styles/floating.css';
	import '../../styles/option.css';
	import { useRenLocale } from '../../i18n';
	import { dateFormat } from '../../utils/format';
	import { createOverlay } from '../../utils/overlay.svelte';
	import { centerOn } from '../../utils/roving';
	import Glyph, { CLOCK } from '../Icon/Glyph.svelte';
	import Input, { enter } from '../Input/Input.svelte';
	import type { TimePickerProps } from './types';

	let {
		defaultValue,
		value = $bindable(defaultValue ?? ''),
		min,
		max,
		step,
		clearable = true,
		onchange,
		'aria-label': ariaLabel,
		...rest
	}: TimePickerProps = $props();

	let input: HTMLInputElement | undefined = $state();
	let surface: HTMLDivElement | undefined = $state();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const overlay = createOverlay(() => surface, {
		inside: () => input?.closest('.ren-field')
	});
	const locked = $derived(Boolean(rest.disabled || rest.readonly));

	$effect(() => {
		if (locked) overlay.hide();
	});

	/**
	 * Every time this field takes, its limits and steps read as the browser does:
	 * steps count from `min`, or else from the default, and a `min` past `max`
	 * spans midnight.
	 */
	const times = $derived.by(() => {
		if (!overlay.mounted) return [];
		const from = read(min || '00:00');
		const to = read(max || '23:59');
		const base = read(min || defaultValue || '00:00');
		const every = Math.max(1, Number(step) / 60 || 1);
		return Array.from({ length: DAY }, (_, time) => time).filter(
			(time) =>
				(time - base) % every === 0 &&
				(from <= to ? from <= time && time <= to : from <= time || time <= to)
		);
	});

	/** `a. m.` and `p. m.`, if the browser, which draws the field, tells them. */
	const halves = $derived.by(() => {
		if (!overlay.mounted) return [];
		const format = new Intl.DateTimeFormat(undefined, {
			hour: 'numeric',
			timeZone: 'UTC'
		});
		return [9, 15].flatMap((hour) =>
			format
				.formatToParts(hour * HOUR * 60_000)
				.flatMap(({ type, value: text }) => (type === 'dayPeriod' ? text : []))
		);
	});

	/** The time the columns stand at: the one written, or else this hour. */
	const at = $derived.by(() => {
		const hour = dateFormat('en-GB', {
			hour: '2-digit',
			timeZone: i18n.timeZone
		});
		return nearest(times, read(value || hour.format(new Date())));
	});

	/** What each column chooses: a `span` of minutes `within` a longer one. */
	const columns = $derived.by(() => {
		const names = new Intl.DisplayNames(i18n.locale, { type: 'dateTimeField' });
		const twelve = halves.length > 0;
		const column = (
			part: string,
			span: number,
			within: number,
			text: (from: number) => string
		) => {
			const near = times.filter(
				(time) => start(time, within) === start(at, within)
			);
			const options = [...new Set(near.map((time) => start(time, span)))];
			return { name: names.of(part), span, options, text };
		};
		return [
			column('hour', HOUR, twelve ? HALF : DAY, (from) =>
				two(twelve ? (from / HOUR) % 12 || 12 : from / HOUR)
			),
			column('minute', 1, HOUR, (from) => two(from % HOUR)),
			...(twelve
				? [column('dayPeriod', HALF, DAY, (from) => halves[from / HALF])]
				: [])
		];
	});

	/** The other parts stay as they are, or as near to that as the field takes. */
	function pick(from: number, span: number): void {
		if (!input) return;
		const near = times.filter((time) => start(time, span) === from);
		const next = write(nearest(near, from + (at % span)));
		enter(input, next + input.value.slice(5)); // its seconds, if it has them
	}

	function focusColumn(index: number): void {
		surface?.children[index]
			?.querySelector<HTMLElement>('.ren-option--active input')
			?.focus();
	}

	/** Opens the panel, or enters it when it is open already. */
	async function open(): Promise<void> {
		if (locked) return;
		overlay.show();
		await tick();
		focusColumn(0);
	}

	function close(): void {
		overlay.hide();
		input?.focus();
	}

	function toggle(): void {
		// A finger gets the picker of its own platform, a wheel or a clock face.
		if (matchMedia('(pointer: coarse)').matches) input?.showPicker();
		else if (overlay.open) close();
		else void open();
	}

	/** The keys that open the browser's own list open this panel instead. */
	function field(node: HTMLInputElement): () => void {
		input = node;
		return on(node, 'keydown', (event) => {
			const { key, altKey } = event;
			if (overlay.open && key === 'Escape') close();
			else if (key === ' ' || key === 'F4' || (altKey && key === 'ArrowDown'))
				void open();
			else return;
			event.preventDefault();
		});
	}

	// Up and Down choose, as in any group of radios; these two walk the columns.
	function handleKeydown(event: KeyboardEvent): void {
		const { key, target } = event;
		const column = (target as Element).closest('[role="radiogroup"]');
		const index = [...(surface?.children ?? [])].indexOf(column as Element);
		if (key === 'Escape' || key === 'Enter') close();
		else if (key === 'ArrowLeft') focusColumn(index - 1);
		else if (key === 'ArrowRight') focusColumn(index + 1);
		else return;
		event.preventDefault();
	}
</script>

<Input
	{...rest}
	{@attach field}
	type="time"
	{min}
	{max}
	{step}
	{defaultValue}
	bind:value={() => value, (next) => (value = next as string)}
	{clearable}
	aria-label={ariaLabel ??
		(rest.label || rest.id ? undefined : i18n.t.timePlaceholder)}
	onchange={(event) => onchange?.(event.currentTarget.value)}
>
	<button
		type="button"
		class="ren-field__button"
		aria-label={i18n.t.timePlaceholder}
		aria-haspopup="dialog"
		aria-expanded={overlay.open}
		aria-controls="ren-time-{uid}"
		disabled={locked}
		onclick={toggle}
	>
		<Glyph d={CLOCK} />
	</button>

	<div
		bind:this={surface}
		{...overlay.props}
		id="ren-time-{uid}"
		class="ren-floating ren-time"
		role="dialog"
		aria-label={rest.label || ariaLabel || i18n.t.timePlaceholder}
		tabindex="-1"
		onkeydown={handleKeydown}
	>
		{#if overlay.mounted}
			{#each columns as { name, span, options, text } (span)}
				<div
					class="ren-time__column ren-fade ren-fade--block"
					role="radiogroup"
					aria-label={name}
					{@attach centerOn(options.indexOf(start(at, span)))}
				>
					{#each options as from (from)}
						<label
							class={[
								'ren-option ren-time__option',
								from === start(at, span) && 'ren-option--active'
							]}
						>
							<!-- Without a form: it writes in the field, which has one. -->
							<input
								type="radio"
								class="ren-sr-only"
								form=""
								name="ren-time-{uid}-{span}"
								checked={!!value && from === start(read(value), span)}
								onchange={() => pick(from, span)}
							/>
							{text(from)}
						</label>
					{/each}
				</div>
			{/each}
		{/if}
	</div>
</Input>

<style>
	/* Each column brings the air around it, where the focus ring of a row fits. */
	.ren-time:popover-open {
		display: flex;
		padding: var(--ren-space-3xs);
		overflow: hidden;
	}

	/* Half a row more than what fits says that there are others. */
	.ren-time__column {
		max-block-size: calc(var(--ren-row-height) * 6.5);
		padding: var(--ren-space-2xs);
		overflow: hidden auto;
		scrollbar-width: none;
	}

	.ren-time__column:focus-within {
		scroll-behavior: smooth;
	}

	.ren-time__option {
		position: relative;
		justify-content: center;
		min-inline-size: var(--ren-space-4xl);
		font-size: var(--ren-font-size-base);
		font-variant-numeric: tabular-nums;
		transition: var(--ren-transition-control);
	}

	.ren-time__option:has(:checked) {
		background: var(--ren-control-solid);
		color: var(--ren-control-foreground);
		font-weight: var(--ren-font-weight-semibold);
	}

	.ren-time__option:has(:focus-visible) {
		outline: var(--ren-focus-outline);
		outline-offset: calc(var(--ren-space-2xs) / 2);
	}
</style>
