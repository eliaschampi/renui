<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		loading: en.loading,
		noData: en.noData,
		noResults: en.noResults,
		search: en.search,
		tableSelectAll: en.tableSelectAll,
		tableSelectRow: en.tableSelectRow,
		paginationRange: en.paginationRange
	};

	const SKELETON_ROWS = 3;
	/** Menus and dialogs opened from a row live inside it, over everything else. */
	const INTERACTIVE =
		'.ren-table__select, button, a, label, input, select, textarea, summary, dialog, [popover], [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"])';

	/** Whether an event started inside a nested control that owns it. */
	function fromControl(event: Event): boolean {
		return (
			event.target instanceof Element && !!event.target.closest(INTERACTIVE)
		);
	}

	function toInteger(value: unknown, min: number, fallback: number): number {
		return typeof value === 'number' && Number.isFinite(value)
			? Math.max(min, Math.floor(value))
			: fallback;
	}
</script>

<script lang="ts" generics="TRow extends object">
	import Search from '@lucide/svelte/icons/search';
	import { untrack } from 'svelte';
	import '../../styles/skeleton.css';
	import { useRenLocale } from '../../i18n';
	import Checkbox from '../Checkbox/Checkbox.svelte';
	import EmptyState from '../EmptyState/EmptyState.svelte';
	import Input from '../Input/Input.svelte';
	import Pagination from '../Pagination/Pagination.svelte';
	import type { TableProps } from './types';

	let {
		layout = 'auto',
		compact = false,
		stripe = false,
		hover = false,
		search = false,
		selectable = false,
		pagination = false,
		paginationMode = 'client',
		noDataText,
		noResultsText,
		searchPlaceholder,
		data,
		itemsPerPage = 10,
		currentPage = 1,
		totalItems,
		loading = false,
		rowKey,
		selected = $bindable([]),
		class: className,
		'aria-label': ariaLabel,
		onrowclick,
		onrowdblclick,
		onrowcontextmenu,
		onrowselect,
		onsearch,
		onpagechange,
		children,
		header,
		thead,
		row,
		tfoot
	}: TableProps<TRow> = $props();

	const i18n = useRenLocale(COPY);
	let query = $state('');
	let localPage = $state(1);

	const server = $derived(pagination && paginationMode === 'server');
	const pageSize = $derived(toInteger(itemsPerPage, 1, 1));

	function identity(item: TRow): string | number | TRow {
		const custom = rowKey?.(item);
		if (custom != null) return custom;
		for (const field of ['id', 'key']) {
			const candidate = Reflect.get(item, field);
			if (typeof candidate === 'string' || typeof candidate === 'number') {
				return candidate;
			}
		}
		return item;
	}

	const filtered = $derived.by(() => {
		const needle = query.trim().toLowerCase();
		if (!data || !needle || !search || server) return data ?? [];
		return data.filter((item) =>
			Object.values(item).some(
				(cell) =>
					cell != null &&
					typeof cell !== 'object' &&
					String(cell).toLowerCase().includes(needle)
			)
		);
	});
	const total = $derived(
		server && totalItems != null ? toInteger(totalItems, 0, 0) : filtered.length
	);
	const pages = $derived(Math.ceil(total / pageSize));
	const page = $derived(
		Math.min(
			Math.max(1, toInteger(server ? currentPage : localPage, 1, 1)),
			Math.max(1, pages)
		)
	);
	const rows = $derived(
		pagination && !server
			? filtered.slice((page - 1) * pageSize, page * pageSize)
			: filtered
	);

	const selectedKeys = $derived(new Set(selected.map(identity)));
	const isSelected = (item: TRow) => selectedKeys.has(identity(item));
	const pageSelected = $derived(
		selectable ? rows.filter(isSelected).length : 0
	);

	const primaryAction = $derived(onrowclick ?? onrowdblclick);
	const keyboardRows = $derived(!!primaryAction || !!onrowcontextmenu);
	const searching = $derived(search && query.trim() !== '');

	function goTo(next: number): void {
		if (!server) localPage = next;
		onpagechange?.(next);
	}

	function handleSearch(): void {
		onsearch?.(query.trim());
		if (pagination && page !== 1) goTo(1);
	}

	function toggleAll(checked: boolean): void {
		const changed = rows.filter((item) => isSelected(item) !== checked);
		if (checked) {
			selected = [...selected, ...changed];
		} else {
			const keys = new Set(changed.map(identity));
			selected = selected.filter((item) => !keys.has(identity(item)));
		}
		for (const item of changed) onrowselect?.(item, checked);
	}

	function toggleRow(item: TRow, checked: boolean): void {
		const key = identity(item);
		selected = checked
			? [...selected, item]
			: selected.filter((entry) => identity(entry) !== key);
		onrowselect?.(item, checked);
	}

	function handleRowKeydown(event: KeyboardEvent, item: TRow, index: number) {
		if (event.defaultPrevented || fromControl(event)) return;
		if (
			onrowcontextmenu &&
			(event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))
		) {
			event.preventDefault();
			const target = event.currentTarget as HTMLElement;
			const rect = target.getBoundingClientRect();
			target.dispatchEvent(
				new MouseEvent('contextmenu', {
					bubbles: true,
					cancelable: true,
					clientX: rect.left,
					clientY: rect.bottom
				})
			);
		} else if (primaryAction && (event.key === 'Enter' || event.key === ' ')) {
			event.preventDefault();
			primaryAction(item, index);
		}
	}

	function handleContextMenu(event: MouseEvent, item: TRow, index: number) {
		if (!onrowcontextmenu || event.defaultPrevented || fromControl(event)) {
			return;
		}
		event.preventDefault();
		onrowcontextmenu(event, item, index);
	}

	// Server pages beyond the end (e.g. last row deleted) request the last one.
	$effect(() => {
		if (server && pages > 0 && page !== toInteger(currentPage, 1, 1)) {
			untrack(() => onpagechange?.(page));
		}
	});

	// Keep local paging inside the range as data shrinks.
	$effect(() => {
		if (pagination && !server && localPage !== page) localPage = page;
	});
</script>

<div
	class={[
		'ren-table ren-surface',
		layout === 'fixed' && 'ren-table--layout-fixed',
		compact && 'ren-table--compact',
		stripe && 'ren-table--stripe',
		(hover || primaryAction) && 'ren-table--hover',
		primaryAction && 'ren-table--clickable',
		className
	]}
>
	{#if search || header}
		<div class="ren-table__header">
			{@render header?.()}
			{#if search}
				<Input
					bind:value={query}
					type="search"
					size="sm"
					icon={Search}
					placeholder={searchPlaceholder ?? i18n.t.search}
					class="ren-table__search"
					oninput={handleSearch}
				/>
			{/if}
		</div>
	{/if}

	<div class="ren-table__wrapper">
		<table aria-label={ariaLabel} aria-busy={loading || undefined}>
			{#if selectable || thead}
				<thead>
					<tr>
						{#if selectable}
							<th class="ren-table__select" scope="col">
								<Checkbox
									aria-label={i18n.t.tableSelectAll}
									checked={pageSelected > 0 && pageSelected === rows.length}
									indeterminate={pageSelected > 0 && pageSelected < rows.length}
									size="sm"
									disabled={loading || rows.length === 0}
									onchange={toggleAll}
								/>
							</th>
						{/if}
						{@render thead?.()}
					</tr>
				</thead>
			{/if}
			<tbody>
				{#if loading}
					<!-- Skeleton rows render below the table, keeping column widths. -->
				{:else if data}
					{#each rows as item, index (identity(item))}
						{@const checked = isSelected(item)}
						<tr
							class={checked ? 'ren-table__row--selected' : undefined}
							tabindex={keyboardRows ? 0 : undefined}
							onclick={(event) => {
								if (!event.defaultPrevented && !fromControl(event)) {
									onrowclick?.(item, index);
								}
							}}
							ondblclick={(event) => {
								if (!event.defaultPrevented && !fromControl(event)) {
									onrowdblclick?.(item, index);
								}
							}}
							oncontextmenu={(event) => handleContextMenu(event, item, index)}
							onkeydown={(event) => handleRowKeydown(event, item, index)}
						>
							{#if selectable}
								<td class="ren-table__select">
									<Checkbox
										aria-label={i18n.t.tableSelectRow(index + 1)}
										{checked}
										size="sm"
										onchange={(next) => toggleRow(item, next)}
									/>
								</td>
							{/if}
							{#if row}
								{@render row({ row: item, index })}
							{:else}
								{#each Object.entries(item) as [field, cell] (field)}
									{#if field !== 'id' && field !== 'key'}
										<td>{cell}</td>
									{/if}
								{/each}
							{/if}
						</tr>
					{/each}
				{:else}
					{@render children?.()}
				{/if}
			</tbody>
			{#if tfoot && !loading && !(data && total === 0)}
				<tfoot>
					<tr>
						{#if selectable}<td></td>{/if}
						{@render tfoot()}
					</tr>
				</tfoot>
			{/if}
		</table>
	</div>

	{#if loading}
		<div class="ren-table__loading" role="status">
			<span class="ren-sr-only">{i18n.t.loading}</span>
			{#each { length: rows.length || SKELETON_ROWS }, index (index)}
				<span class="ren-skeleton ren-skeleton--text" aria-hidden="true"></span>
			{/each}
		</div>
	{:else if data && total === 0}
		<EmptyState
			icon={searching ? Search : undefined}
			title={searching
				? (noResultsText ?? i18n.t.noResults)
				: (noDataText ?? i18n.t.noData)}
		/>
	{/if}

	{#if pagination && total > 0}
		<div class="ren-table__footer">
			<span class="ren-table__range">
				{i18n.t.paginationRange(
					(page - 1) * pageSize + 1,
					Math.min(page * pageSize, total),
					total
				)}
			</span>
			{#if pages > 1}
				<Pagination
					{page}
					{pages}
					disabled={loading}
					class="ren-table__pagination"
					onpagechange={goTo}
				/>
			{/if}
		</div>
	{/if}
</div>

<style>
	/* Names, rows and paging are one pane. Its corners are concentric: a row lies as
	   far in as the pane is rounder than the row, and what it says falls on the line
	   of a card. */
	.ren-table {
		--ren-table-column-main-width: 48%;
		--ren-table-column-main-min-width: 10rem;
		--ren-table-column-actions-width: 7.5rem;
		--ren-table-column-compact-width: 6.25rem;
		--ren-table-gutter: var(--ren-space-sm);
		--ren-table-cell-padding: var(--ren-space-sm) var(--ren-table-gutter);
		--ren-table-row-height: calc(var(--ren-row-height) + var(--ren-space-md));
		--ren-table-row-hover: var(--ren-color-hover);
		--ren-table-row-selected: color-mix(
			in srgb,
			var(--ren-color-primary-bg) 60%,
			transparent
		);
		--ren-table-rule: var(--ren-color-border-light);
		--ren-table-inset: calc(
			var(--ren-surface-radius) - var(--ren-radius-control)
		);
		--ren-table-line: calc(var(--ren-table-inset) + var(--ren-table-gutter));
		inline-size: 100%;
		min-inline-size: 0;
	}

	.ren-table--compact {
		--ren-table-gutter: calc(var(--ren-space-xs) + var(--ren-space-3xs));
		--ren-table-cell-padding: var(--ren-space-xs) var(--ren-table-gutter);
		--ren-table-row-height: calc(var(--ren-row-height) + var(--ren-space-2xs));
		font-size: var(--ren-font-size-sm);
	}

	/* A card or a dialog is its pane: the names line up with the title. */
	:global(:is(.ren-card, .ren-dialog)) .ren-table {
		--ren-surface-bg: none;
		--ren-surface-border: 0;
		--ren-table-inset: 0px;
		inline-size: calc(100% + 2 * var(--ren-table-gutter));
		margin-inline: calc(-1 * var(--ren-table-gutter));
	}

	/* Toolbar: wraps on its own when space runs out. */
	.ren-table__header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--ren-space-sm);
		padding: var(--ren-table-line) var(--ren-table-line) 0;
	}

	.ren-table__header > :global(.ren-heading) {
		flex: 1 1 auto;
	}

	.ren-table__header :global(.ren-table__search) {
		flex: 1 1 var(--ren-min-width-md);
		max-inline-size: var(--ren-centered-card-width-sm);
	}

	/* Positioned, so hidden text in a far column stays inside the scroller. */
	.ren-table__wrapper {
		position: relative;
		margin: var(--ren-table-inset);
		overflow-x: auto;
		border-radius: var(--ren-radius-control);
	}

	/* What it says wraps before anything has to scroll out of sight. */
	table {
		inline-size: 100%;
		border-spacing: 0;
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-snug);
	}

	.ren-table--layout-fixed table {
		table-layout: fixed;
	}

	.ren-table--layout-fixed :global(.ren-table-column--main) {
		inline-size: var(--ren-table-column-main-width);
		min-inline-size: var(--ren-table-column-main-min-width);
	}

	.ren-table--layout-fixed :global(th.ren-table-column--actions) {
		inline-size: var(--ren-table-column-actions-width);
	}

	.ren-table--layout-fixed :global(th.ren-table-column--compact) {
		inline-size: var(--ren-table-column-compact-width);
	}

	/* What is read is ruled, like a list; the light behind a row is rounded. */
	table :global(td),
	table :global(th) {
		block-size: var(--ren-table-row-height);
		padding: var(--ren-table-cell-padding);
		background: linear-gradient(var(--ren-table-rule) 0 0) top / 100%
			var(--ren-border-width-thin) no-repeat var(--ren-table-light, transparent);
	}

	tbody > :global(tr) {
		border-radius: var(--ren-radius-control);
	}

	table :global(td:first-child),
	table :global(th:first-child) {
		border-start-start-radius: var(--ren-radius-control);
		border-end-start-radius: var(--ren-radius-control);
	}

	table :global(td:last-child),
	table :global(th:last-child) {
		border-start-end-radius: var(--ren-radius-control);
		border-end-end-radius: var(--ren-radius-control);
	}

	thead,
	tbody:first-child > :global(tr:first-child),
	.ren-table--stripe {
		--ren-table-rule: transparent;
	}

	tfoot {
		--ren-table-rule: var(--ren-color-border-strong);
		font-weight: var(--ren-font-weight-semibold);
	}

	.ren-table--stripe tbody > :global(tr:nth-child(even)) {
		--ren-table-light: color-mix(
			in srgb,
			var(--ren-color-hover) 50%,
			transparent
		);
	}

	.ren-table--hover tbody > :global(tr:hover) {
		--ren-table-light: var(--ren-table-row-hover);
	}

	.ren-table tbody > .ren-table__row--selected {
		--ren-table-light: var(--ren-table-row-selected);
	}

	.ren-table--clickable tbody > :global(tr) {
		cursor: pointer;
	}

	/* The names of the columns are a band over them. A th inherits the alignment,
	   and a text utility still wins over it. */
	thead {
		--ren-table-light: var(--ren-color-tile);
		text-align: left;
	}

	thead :global(th) {
		block-size: var(--ren-space-2xl);
		padding-block: 0;
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-semibold);
		letter-spacing: var(--ren-letter-spacing-wide);
		white-space: nowrap;
	}

	/* A name and its detail: <td>Name<small>detail</small></td>. */
	tbody :global(td > small) {
		display: block;
	}

	/* A column of names that lead somewhere reads as names. */
	tbody :global(td:has(> small)),
	tbody :global(td > a:not([class])) {
		color: inherit;
		font-weight: var(--ren-font-weight-medium);
	}

	tbody :global(td > a:not([class]):not(:hover)) {
		text-decoration-color: transparent;
	}

	/* What the buttons of a row cover is opaque, on the ground that holds them. */
	:global(.ren-dialog) .ren-table {
		--ren-table-ground: var(--ren-color-surface-raised);
	}

	:global(
			:is(.ren-card, .ren-dialog) :is(.ren-surface, .ren-card, .ren-fieldset)
		)
		.ren-table {
		--ren-table-well: var(--ren-color-tile);
	}

	/* What can be done with a row stays in view when the rest has to scroll. (Asked
	   of the table, a menu that opens in a row would restyle them all.) */
	table :global(td:last-child:has(.ren-button)),
	thead:has(+ tbody :global(td:last-child .ren-button)) :global(th:last-child) {
		position: sticky;
		inset-inline-end: 0;
		background:
			linear-gradient(var(--ren-table-rule) 0 0) top / 100%
				var(--ren-border-width-thin) no-repeat,
			linear-gradient(var(--ren-table-light, transparent) 0 0),
			linear-gradient(var(--ren-table-cover-well, transparent) 0 0),
			var(--ren-table-cover, transparent);
	}

	/* That column is glass like the rest until something passes under it: a scroll
	   timeline runs only while there is overflow. */
	.ren-table__wrapper {
		animation: ren-table-cover linear both;
		animation-timeline: scroll(self inline);
	}

	@keyframes ren-table-cover {
		from,
		to {
			--ren-table-cover: var(--ren-table-ground, var(--ren-color-surface));
			--ren-table-cover-well: var(--ren-table-well, transparent);
		}
	}

	.ren-table__select {
		inline-size: var(--ren-space-2xl);
		padding-inline-end: 0;
	}

	.ren-table__select > :global(label) {
		display: flex;
	}

	.ren-table__loading {
		display: grid;
		grid-auto-rows: var(--ren-table-row-height);
		align-items: center;
		padding: 0 var(--ren-table-line) var(--ren-table-inset);
	}

	/* Range on the start edge, pages on the end edge; wraps naturally. */
	.ren-table__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--ren-space-xs) var(--ren-space-md);
		padding: 0 var(--ren-table-line) var(--ren-table-line);
	}

	.ren-table__range {
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-snug);
		font-variant-numeric: tabular-nums;
	}

	/* The pagination is an inline-size container, so it has no intrinsic width
	   for `flex-wrap` to see: the basis is what sends it to its own line. */
	.ren-table__footer :global(.ren-table__pagination) {
		flex: 1 1 19rem;
		inline-size: auto;
		justify-content: flex-end;
	}
</style>
