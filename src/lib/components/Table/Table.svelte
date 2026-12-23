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
		'.ren-table__td--select, button, a, label, input, select, textarea, summary, dialog, [popover], [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"])';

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
	import '../../styles/edge-fade.css';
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
		class: className = '',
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
		'ren-table',
		layout === 'fixed' && 'ren-table--layout-fixed',
		compact && 'ren-table--compact',
		stripe && 'ren-table--stripe',
		hover && 'ren-table--hover',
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

	<div class="ren-table__panel" aria-busy={loading || undefined}>
		<div class="ren-table__wrapper ren-edge-fade">
			<table class="ren-table__content" aria-label={ariaLabel}>
				{#if selectable || thead}
					<thead class="ren-table__thead">
						<tr>
							{#if selectable}
								<th class="ren-table__th ren-table__th--select" scope="col">
									<Checkbox
										aria-label={i18n.t.tableSelectAll}
										checked={pageSelected > 0 && pageSelected === rows.length}
										indeterminate={pageSelected > 0 &&
											pageSelected < rows.length}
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
				<tbody class="ren-table__tbody">
					{#if loading}
						<!-- Skeleton rows render below the table, keeping column widths. -->
					{:else if data}
						{#each rows as item, index (identity(item))}
							{@const checked = isSelected(item)}
							<tr
								class={[
									'ren-table__row',
									checked && 'ren-table__row--selected',
									primaryAction && 'ren-table__row--clickable'
								]}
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
									<td class="ren-table__td ren-table__td--select">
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
											<td class="ren-table__td">{cell}</td>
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
					<tfoot class="ren-table__tfoot">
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
				{#each { length: SKELETON_ROWS }, index (index)}
					<span class="ren-skeleton ren-skeleton--text" aria-hidden="true"
					></span>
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
</div>

<style>
	.ren-table {
		--ren-table-column-main-width: 48%;
		--ren-table-column-main-min-width: 10rem;
		--ren-table-column-actions-width: 7.5rem;
		--ren-table-column-compact-width: 6.25rem;
		--ren-table-cell-padding: var(--ren-space-sm) var(--ren-space-md);
		--ren-table-row-hover: var(--ren-color-hover);
		--ren-table-row-selected: var(--ren-color-primary-bg);
		display: flex;
		flex-direction: column;
		gap: var(--ren-space-sm);
		inline-size: 100%;
		min-inline-size: 0;
	}

	.ren-table--compact {
		--ren-table-cell-padding: var(--ren-space-xs) var(--ren-space-sm);
	}

	/* Toolbar: wraps to a column on its own when space runs out. */
	.ren-table__header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--ren-space-sm);
	}

	.ren-table__header :global(.ren-table__search) {
		flex: 1 1 var(--ren-min-width-md);
		max-inline-size: var(--ren-centered-card-width-sm);
	}

	/* Names, rows and paging are one sheet of paper. */
	.ren-table__panel {
		overflow: hidden;
		background: var(--ren-color-surface);
		border: var(--ren-border-width-thin) solid var(--ren-color-border);
		border-radius: var(--ren-surface-radius);
		box-shadow: var(--ren-shadow-sm);
	}

	/* Inside a card it is already on paper: only the line stays. */
	:global(.ren-card) .ren-table__panel {
		border-radius: var(--ren-radius-panel);
		box-shadow: none;
	}

	/* Positioned, so hidden text in a far column stays inside the scroller. */
	.ren-table__wrapper {
		position: relative;
		overflow-x: auto;
	}

	.ren-table__content {
		inline-size: 100%;
		/* Collapsed borders are shared, half a pixel to each row. */
		border-collapse: separate;
		border-spacing: 0;
		font-size: var(--ren-font-size-sm);
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-snug);
	}

	.ren-table--layout-fixed .ren-table__content {
		table-layout: fixed;
		/* Honor column minimums; the wrapper scrolls past 100%. */
		min-inline-size: max(100%, min-content);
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

	.ren-table__thead {
		background: var(--ren-color-surface-inset);
	}

	.ren-table__th,
	.ren-table__thead :global(th) {
		block-size: var(--ren-control-height-md);
		padding: var(--ren-table-cell-padding);
		padding-block: 0;
		color: var(--ren-color-text-muted);
		font-weight: var(--ren-font-weight-medium);
		text-align: start;
		white-space: nowrap;
	}

	.ren-table__td,
	.ren-table__tbody :global(td),
	.ren-table__tfoot :global(td) {
		padding: var(--ren-table-cell-padding);
		vertical-align: middle;
	}

	.ren-table__tfoot {
		background: var(--ren-color-surface-inset);
		font-weight: var(--ren-font-weight-semibold);
	}

	/* A name and its detail: <td>Name<small>detail</small></td>. */
	.ren-table__tbody :global(td > small) {
		display: block;
	}

	.ren-table__tbody :global(:is(td:has(> small), td > a:not([class]))) {
		font-weight: var(--ren-font-weight-medium);
	}

	/* A column of names that lead somewhere reads as names. */
	.ren-table__tbody :global(td > a:not([class])) {
		color: inherit;
	}

	.ren-table__tbody :global(td > a:not([class]):not(:hover)) {
		text-decoration-color: transparent;
	}

	.ren-table__th--select,
	.ren-table__td--select {
		inline-size: var(--ren-space-2xl);
		padding-inline-end: 0;
	}

	.ren-table__th--select > :global(*),
	.ren-table__td--select > :global(*) {
		display: flex;
	}

	/* A hairline above each row, so the last one never doubles the edge. */
	.ren-table__tbody > :global(tr > *) {
		border-block-start: var(--ren-border-width-thin) solid
			var(--ren-color-border-light);
	}

	.ren-table__content
		> .ren-table__tbody:first-child
		> :global(:first-child > *) {
		border-block-start: 0;
	}

	.ren-table__row {
		transition: background-color var(--ren-duration-fast)
			var(--ren-easing-default);
	}

	.ren-table--stripe .ren-table__row:nth-child(even) {
		background: color-mix(in srgb, var(--ren-color-hover) 50%, transparent);
	}

	.ren-table__row--clickable {
		cursor: pointer;
	}

	.ren-table .ren-table__row--clickable:hover,
	.ren-table--hover .ren-table__row:hover {
		background: var(--ren-table-row-hover);
	}

	.ren-table .ren-table__row.ren-table__row--selected {
		background: var(--ren-table-row-selected);
	}

	.ren-table__loading {
		display: grid;
		gap: var(--ren-space-md);
		padding: var(--ren-space-md);
	}

	/* Range on the start edge, pages on the end edge; wraps naturally. */
	.ren-table__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--ren-space-xs) var(--ren-space-md);
		padding: var(--ren-space-xs) var(--ren-space-md);
		border-block-start: var(--ren-border-width-thin) solid
			var(--ren-color-border-light);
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
