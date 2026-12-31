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
	import './Table.css';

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
	class={['ren-table ren-surface', compact && 'ren-table--compact', className]}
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
		<table
			class={[
				'ren-table__grid',
				layout === 'fixed' && 'ren-table__grid--fixed',
				stripe && 'ren-table__grid--stripe',
				(hover || primaryAction) && 'ren-table__grid--hover',
				primaryAction && 'ren-table__grid--clickable'
			]}
			aria-label={ariaLabel}
			aria-busy={loading || undefined}
		>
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
						{const checked = $derived(isSelected(item))}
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
