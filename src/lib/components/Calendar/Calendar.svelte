<script module lang="ts">
	import * as en from '../../i18n/en';
	import { parseDate, parseMonth } from '../../utils/date';

	const COPY = {
		calendarPrevious: en.calendarPrevious,
		calendarNext: en.calendarNext,
		calendarPreviousYear: en.calendarPreviousYear,
		calendarNextYear: en.calendarNextYear,
		calendarMonth: en.calendarMonth,
		calendarYear: en.calendarYear
	};

	interface GridCell {
		key: string;
		text: string | number;
		label: string;
		outside?: boolean;
	}

	function normalizeBound(
		value: string | undefined,
		isMonth: boolean
	): string | undefined {
		if (!value) return undefined;
		if (isMonth && parseMonth(value)) return value;
		return parseDate(value) ? (isMonth ? value.slice(0, 7) : value) : undefined;
	}
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import { useRenLocale } from '../../i18n';
	import {
		CALENDAR_YEAR_SPAN,
		addDays,
		addMonths,
		monthGrid,
		monthKey,
		toIsoDate,
		toIsoMonth,
		today,
		weekStartOf
	} from '../../utils/date';
	import { dateFormat } from '../../utils/format';
	import Glyph, {
		CHEVRON_DOWN,
		CHEVRON_LEFT,
		CHEVRON_RIGHT
	} from '../Icon/Glyph.svelte';
	import type { CalendarProps } from './types';

	let {
		type = 'date',
		value = $bindable(''),
		range = false,
		start = $bindable(''),
		end = $bindable(''),
		min,
		max,
		isDateDisabled,
		weekStart,
		color = 'primary',
		disabled = false,
		'aria-label': ariaLabel,
		class: className,
		onchange
	}: CalendarProps = $props();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const titleId = `ren-calendar-${uid}-title`;
	let grid: HTMLTableElement | undefined = $state();
	// First pick of a range until the second completes it; the bound ends
	// change only once both are known.
	let anchor = $state('');
	let hovered = $state('');

	const isMonth = $derived(type === 'month');
	const now = $derived(today(i18n.timeZone));
	const nowKey = $derived(isMonth ? now.slice(0, 7) : now);
	const minBound = $derived(normalizeBound(min, isMonth));
	const maxBound = $derived(normalizeBound(max, isMonth));
	const minScope = $derived(minBound?.slice(0, isMonth ? 4 : 7));
	const maxScope = $derived(maxBound?.slice(0, isMonth ? 4 : 7));

	const parseKey = (key: string) =>
		isMonth ? parseMonth(key) : parseDate(key);
	const toKey = (date: Date) => (isMonth ? toIsoMonth(date) : toIsoDate(date));
	const clamp = (key: string) =>
		minBound && key < minBound
			? minBound
			: maxBound && key > maxBound
				? maxBound
				: key;
	const blocked = (key: string) =>
		(!!minBound && key < minBound) ||
		(!!maxBound && key > maxBound) ||
		!!isDateDisabled?.(key);

	// The roving cell, whose month (or year) is shown. It follows the selected
	// value (or range start); arrows, paging, the menus and picks move it while
	// the selection they were made under stands.
	const selected = () => (range ? start : value);
	let moved: { key: string; selection: string } | undefined = $state.raw();
	const focused = $derived.by(() => {
		const key = selected();
		if (moved?.selection === key && parseKey(moved.key))
			return clamp(moved.key);
		return clamp(parseKey(key) ? key : nowKey);
	});
	const view = $derived(parseKey(focused) ?? (parseKey(nowKey) as Date));
	const viewYear = $derived(view.getUTCFullYear());
	const viewMonth = $derived(view.getUTCMonth());
	const firstDay = $derived(weekStart ?? weekStartOf(i18n.locale));

	const formats = $derived.by(() => {
		const utc = (options: Intl.DateTimeFormatOptions) =>
			dateFormat(i18n.locale, { ...options, timeZone: 'UTC' });
		return {
			weekday: utc({ weekday: 'short' }),
			day: utc({ dateStyle: 'full' }),
			month: utc({ month: isMonth ? 'short' : 'long' }),
			title: utc({ month: 'long', year: 'numeric' })
		};
	});
	const months = $derived(
		Array.from({ length: 12 }, (_, month) =>
			formats.month.format(Date.UTC(2000, month, 1))
		)
	);
	const weeks = $derived(isMonth ? [] : monthGrid(view, firstDay));
	const rows = $derived.by((): GridCell[][] => {
		if (isMonth) {
			return Array.from({ length: 4 }, (_, row) =>
				Array.from({ length: 3 }, (_, col) => {
					const month = row * 3 + col;
					return {
						key: monthKey(viewYear, month),
						text: months[month],
						label: formats.title.format(Date.UTC(viewYear, month, 1))
					};
				})
			);
		}
		return weeks.map((week) =>
			week.map((day) => ({
				key: toIsoDate(day),
				text: day.getUTCDate(),
				label: formats.day.format(day),
				outside: day.getUTCMonth() !== viewMonth
			}))
		);
	});

	const years = $derived.by(() => {
		const year = Number(now.slice(0, 4));
		const first = minBound
			? Number(minBound.slice(0, 4))
			: Math.min(year - CALENDAR_YEAR_SPAN, viewYear);
		const last = maxBound
			? Number(maxBound.slice(0, 4))
			: Math.max(year + CALENDAR_YEAR_SPAN, viewYear);
		return Array.from({ length: last - first + 1 }, (_, i) => first + i);
	});
	const scope = $derived(
		monthKey(viewYear, viewMonth).slice(0, isMonth ? 4 : 7)
	);

	// Highlighted span: the range being picked (anchor to pointer or focus),
	// else the bound selection.
	const span = $derived.by((): [string, string] | undefined => {
		if (range && anchor) {
			const other = hovered || focused;
			return other < anchor ? [other, anchor] : [anchor, other];
		}
		const from = range ? start : value;
		if (!from) return undefined;
		return [from, range ? end || from : from];
	});

	function show(date: Date): void {
		moved = { key: toKey(date), selection: selected() };
	}

	function select(key: string): void {
		if (disabled || blocked(key)) return;
		moved = { key, selection: range ? start : key };
		if (!range) {
			value = key;
			onchange?.(key);
		} else if (!anchor) {
			anchor = key;
		} else {
			const [from, to] = anchor <= key ? [anchor, key] : [key, anchor];
			anchor = hovered = '';
			start = from;
			end = to;
			moved = { key, selection: from };
			onchange?.(from, to);
		}
	}

	async function handleKeydown(event: KeyboardEvent): Promise<void> {
		const { key, shiftKey } = event;
		let next: Date | undefined;
		const cols = isMonth ? 3 : 7;
		const step =
			key === 'ArrowLeft'
				? -1
				: key === 'ArrowRight'
					? 1
					: key === 'ArrowUp'
						? -cols
						: key === 'ArrowDown'
							? cols
							: 0;
		if (step) next = isMonth ? addMonths(view, step) : addDays(view, step);
		else if (key === 'PageUp' || key === 'PageDown') {
			const unit = (isMonth ? 12 : 1) * (shiftKey ? (isMonth ? 10 : 12) : 1);
			next = addMonths(view, (key === 'PageUp' ? -1 : 1) * unit);
		} else if (key === 'Home' || key === 'End') {
			if (isMonth) {
				next = addMonths(view, (key === 'Home' ? 0 : 11) - viewMonth);
			} else {
				const lead = (view.getUTCDay() - firstDay + 7) % 7;
				next = addDays(view, key === 'Home' ? -lead : 6 - lead);
			}
		}
		if (!next) return;
		hovered = '';
		event.preventDefault();
		show(next);
		await tick();
		grid?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
	}
</script>

<div
	class={[
		'ren-calendar',
		`ren-tone ren-tone--${color}`,
		disabled && 'ren-calendar--disabled',
		className
	]}
>
	<div class="ren-calendar__header">
		<span id={titleId} class="ren-sr-only" aria-live="polite">
			{isMonth ? viewYear : formats.title.format(view)}
		</span>
		<div class="ren-calendar__menus">
			{#if !isMonth}
				<span class="ren-calendar__menu">
					<select
						aria-label={i18n.t.calendarMonth}
						value={viewMonth}
						{disabled}
						onchange={(event) =>
							show(
								addMonths(view, Number(event.currentTarget.value) - viewMonth)
							)}
					>
						{#each months as name, month (month)}
							{@const key = monthKey(viewYear, month)}
							<option
								value={month}
								disabled={(!!minScope && key < minScope) ||
									(!!maxScope && key > maxScope)}>{name}</option
							>
						{/each}
					</select>
					<span
						class="ren-calendar__face ren-calendar__face--month"
						aria-hidden="true"
					>
						{months[viewMonth]}<Glyph d={CHEVRON_DOWN} />
					</span>
				</span>
			{/if}
			<span class="ren-calendar__menu">
				<select
					aria-label={i18n.t.calendarYear}
					value={viewYear}
					{disabled}
					onchange={(event) =>
						show(
							addMonths(
								view,
								(Number(event.currentTarget.value) - viewYear) * 12
							)
						)}
				>
					{#each years as year (year)}
						<option value={year}>{year}</option>
					{/each}
				</select>
				<span class="ren-calendar__face" aria-hidden="true">
					{viewYear}<Glyph d={CHEVRON_DOWN} />
				</span>
			</span>
		</div>
		<button
			type="button"
			class="ren-calendar__step"
			aria-label={isMonth
				? i18n.t.calendarPreviousYear
				: i18n.t.calendarPrevious}
			disabled={disabled || (!!minScope && scope <= minScope)}
			onclick={() => show(addMonths(view, isMonth ? -12 : -1))}
		>
			<Glyph d={CHEVRON_LEFT} />
		</button>
		<button
			type="button"
			class="ren-calendar__step"
			aria-label={isMonth ? i18n.t.calendarNextYear : i18n.t.calendarNext}
			disabled={disabled || (!!maxScope && scope >= maxScope)}
			onclick={() => show(addMonths(view, isMonth ? 12 : 1))}
		>
			<Glyph d={CHEVRON_RIGHT} />
		</button>
	</div>

	<table
		bind:this={grid}
		class={['ren-calendar__grid', isMonth && 'ren-calendar__grid--months']}
		role="grid"
		aria-label={ariaLabel}
		aria-labelledby={ariaLabel ? undefined : titleId}
		onkeydown={handleKeydown}
		onpointerleave={() => (hovered = '')}
	>
		{#if !isMonth}
			<thead>
				<tr>
					{#each weeks[0] as day, column (column)}
						<th scope="col">{formats.weekday.format(day)}</th>
					{/each}
				</tr>
			</thead>
		{/if}
		<tbody>
			{#each rows as row, rowIndex (rowIndex)}
				<tr>
					{#each row as cell, column (column)}
						{@const edge =
							!!span && (cell.key === span[0] || cell.key === span[1])}
						{@const band = !!span && span[0] !== span[1]}
						<td
							class={[
								'ren-calendar__cell',
								band && cell.key === span[0] && 'ren-calendar__cell--start',
								band && cell.key === span[1] && 'ren-calendar__cell--end',
								band &&
									cell.key > span[0] &&
									cell.key < span[1] &&
									'ren-calendar__cell--within'
							]}
							aria-selected={edge}
						>
							<button
								type="button"
								class={[
									'ren-calendar__day',
									cell.outside && 'ren-calendar__day--outside',
									cell.key === nowKey && 'ren-calendar__day--today',
									edge && 'ren-calendar__day--selected'
								]}
								tabindex={cell.key === focused ? 0 : -1}
								aria-label={cell.label}
								aria-current={cell.key === nowKey ? 'date' : undefined}
								aria-disabled={blocked(cell.key) || undefined}
								{disabled}
								onclick={() => select(cell.key)}
								onpointerenter={() => {
									if (anchor) hovered = cell.key;
								}}
							>
								{cell.text}
							</button>
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.ren-calendar {
		/* Seven of them fit a card on the narrowest phone. */
		--ren-calendar-cell: min(var(--ren-control-height-sm), 10.5vw);
		--ren-icon-size: var(--ren-icon-sm);
		display: flex;
		flex-direction: column;
		gap: var(--ren-space-xs);
		font-size: var(--ren-font-size-sm);
		color: var(--ren-color-text);
	}

	.ren-calendar--disabled {
		opacity: var(--ren-opacity-disabled);
		pointer-events: none;
	}

	.ren-calendar__header {
		display: flex;
		align-items: center;
		gap: var(--ren-space-2xs);
	}

	.ren-calendar__menus {
		display: flex;
		flex: 1;
		min-inline-size: 0;
	}

	/* A native select, transparent, over the face that draws it: every platform
	   keeps its own picker (a wheel on touch) for long year lists. */
	.ren-calendar__menu {
		position: relative;
		display: inline-flex;
	}

	.ren-calendar__menu select {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		opacity: 0;
		cursor: pointer;
	}

	.ren-calendar__face {
		display: inline-flex;
		align-items: center;
		gap: var(--ren-space-2xs);
		padding: var(--ren-space-2xs) var(--ren-space-xs);
		font-size: var(--ren-font-size-base);
		font-weight: var(--ren-font-weight-semibold);
		border-radius: var(--ren-radius-control);
		transition: var(--ren-transition-control);
	}

	.ren-calendar__face--month {
		text-transform: capitalize;
	}

	.ren-calendar__face :global(.ren-icon) {
		--ren-icon-size: var(--ren-icon-xs);
		color: var(--ren-color-text-muted);
	}

	.ren-calendar__menu:hover .ren-calendar__face {
		background: var(--ren-color-hover);
	}

	.ren-calendar__menu select:focus-visible + .ren-calendar__face {
		outline: var(--ren-focus-outline);
		outline-offset: var(--ren-focus-outline-offset);
	}

	.ren-calendar__step,
	.ren-calendar__day {
		display: inline-grid;
		place-items: center;
		padding: 0;
		color: inherit;
		background: transparent;
		border: 0;
		border-radius: var(--ren-radius-control);
		cursor: pointer;
		transition: var(--ren-transition-control);
	}

	.ren-calendar__step {
		inline-size: var(--ren-control-height-xs);
		block-size: var(--ren-control-height-xs);
		color: var(--ren-color-text-muted);
	}

	.ren-calendar__step:hover,
	.ren-calendar__day:hover {
		color: var(--ren-color-text);
		background-color: var(--ren-color-hover);
	}

	.ren-calendar__step:disabled,
	.ren-calendar__day[aria-disabled='true'] {
		opacity: var(--ren-opacity-disabled);
		pointer-events: none;
	}

	/* Rows keep a hairline apart; columns touch so a range reads as one band. */
	.ren-calendar__grid {
		inline-size: 100%;
		border-collapse: separate;
		border-spacing: 0 calc(var(--ren-space-2xs) / 2);
	}

	.ren-calendar__grid--months {
		border-spacing: 0 var(--ren-space-2xs);
	}

	.ren-calendar__grid th {
		block-size: var(--ren-calendar-cell);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-medium);
		color: var(--ren-color-text-muted);
		text-transform: capitalize;
	}

	.ren-calendar__cell {
		padding: 0;
	}

	.ren-calendar__cell--within {
		background: var(--ren-tone-soft);
	}

	.ren-calendar__cell--start:not(:last-child) {
		background: linear-gradient(
			to right,
			transparent 50%,
			var(--ren-tone-soft) 50%
		);
	}

	.ren-calendar__cell--end:not(:first-child) {
		background: linear-gradient(
			to left,
			transparent 50%,
			var(--ren-tone-soft) 50%
		);
	}

	.ren-calendar__day {
		inline-size: 100%;
		min-inline-size: var(--ren-calendar-cell);
		block-size: var(--ren-calendar-cell);
		font-variant-numeric: tabular-nums;
	}

	.ren-calendar__grid--months .ren-calendar__day {
		min-inline-size: calc(var(--ren-calendar-cell) * 2.35);
		block-size: var(--ren-control-height-md);
		font-weight: var(--ren-font-weight-medium);
		text-transform: capitalize;
	}

	.ren-calendar__cell--within .ren-calendar__day {
		color: var(--ren-tone-ink);
	}

	.ren-calendar__day--outside {
		color: var(--ren-color-text-muted);
	}

	/* Today is marked under its number, so it can also be the chosen day. */
	.ren-calendar__day--today {
		background-image: radial-gradient(
			circle closest-side,
			currentColor 80%,
			transparent
		);
		background-position: center calc(100% - var(--ren-space-2xs) / 2);
		background-size: var(--ren-space-2xs) var(--ren-space-2xs);
		background-repeat: no-repeat;
		font-weight: var(--ren-font-weight-semibold);
		color: var(--ren-tone-ink);
	}

	.ren-calendar__day--selected,
	.ren-calendar__day--selected:hover {
		font-weight: var(--ren-font-weight-semibold);
		color: var(--ren-control-foreground);
		background-color: var(--ren-control-solid);
	}

	@media (forced-colors: active) {
		.ren-calendar__day--selected {
			color: HighlightText;
			background-color: Highlight;
			forced-color-adjust: none;
		}
	}
</style>
