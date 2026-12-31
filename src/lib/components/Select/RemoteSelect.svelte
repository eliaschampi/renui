<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		noResults: en.noResults,
		selectMinQuery: en.selectMinQuery,
		selectSearchError: en.selectSearchError
	};

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts" generics="TItem">
	import { useRenLocale } from '../../i18n';
	import Select from './Select.svelte';
	import type { RemoteSelectProps, SelectOption } from './types';

	let {
		value = $bindable(''),
		selected = $bindable(null),
		endpoint,
		error,
		minQueryLength = 1,
		debounceMs = 250,
		limit = 20,
		searchParam = 'q',
		noResultsText,
		errorMessageFallback,
		getOptionValue,
		getOptionLabel,
		getOptionDisabled,
		getSearchParams,
		onchange,
		...field
	}: RemoteSelectProps<TItem> = $props();

	const i18n = useRenLocale(COPY);
	let loading = $state(false);
	let errorMessage = $state('');
	let results = $state<TItem[]>([]);
	let query = $state('');
	let timer: ReturnType<typeof setTimeout> | undefined;
	let request: AbortController | undefined;

	const emptyText = $derived(
		query.length < minQueryLength
			? i18n.t.selectMinQuery(minQueryLength)
			: (noResultsText ?? i18n.t.noResults)
	);
	const options = $derived.by<SelectOption[]>(() => {
		const current = selected ? getOptionValue(selected) : null;
		const items = selected
			? [
					selected,
					...results.filter((item) => getOptionValue(item) !== current)
				]
			: results;
		return items.map((item) => ({
			value: getOptionValue(item),
			label: getOptionLabel(item),
			disabled: getOptionDisabled?.(item) ?? false
		}));
	});

	function cancel(): void {
		clearTimeout(timer);
		request?.abort();
	}

	function select(item: TItem | null): void {
		selected = item;
		value = item ? getOptionValue(item) : '';
		onchange?.(item);
	}

	function handleSearch(text: string): void {
		query = text.trim();
		errorMessage = '';
		cancel();
		if (selected && query !== getOptionLabel(selected).trim()) select(null);
		if (query.length < minQueryLength) {
			loading = false;
			results = [];
			return;
		}
		loading = true;
		timer = setTimeout(() => void search(query), debounceMs);
	}

	function fail(message: string): void {
		errorMessage = message || errorMessageFallback || i18n.t.selectSearchError;
		results = [];
	}

	async function search(text: string): Promise<void> {
		const controller = (request = new AbortController());
		const isCurrent = () =>
			request === controller && !controller.signal.aborted;
		const params = new URLSearchParams();
		for (const [key, entry] of Object.entries({
			...getSearchParams?.(),
			[searchParam]: text,
			limit
		})) {
			if (entry != null) params.set(key, String(entry));
		}

		try {
			const separator = endpoint.includes('?') ? '&' : '?';
			const response = await fetch(`${endpoint}${separator}${params}`, {
				signal: controller.signal
			});
			const payload = (await response.json().catch(() => ({}))) as {
				message?: unknown;
				items?: TItem[];
			};
			if (!isCurrent()) return;
			if (!response.ok) {
				// Only a server-provided message is user-facing copy.
				fail(typeof payload.message === 'string' ? payload.message : '');
			} else {
				results = payload.items ?? [];
			}
		} catch {
			// Network and parse failures never surface their raw text.
			if (isCurrent()) fail('');
		} finally {
			if (isCurrent()) loading = false;
		}
	}

	function handleChange(next: unknown): void {
		if (typeof next !== 'string') {
			results = [];
			select(null);
			return;
		}
		const match = (item: TItem | null) =>
			item && getOptionValue(item) === next ? item : null;
		select(match(selected) ?? results.find(match) ?? null);
	}

	$effect(() => cancel);
</script>

<Select
	{...field}
	value={selected ? getOptionValue(selected) : value}
	{options}
	searchable
	searchMode="server"
	{loading}
	error={errorMessage || error}
	noDataText={emptyText}
	onsearch={handleSearch}
	onclose={() => {
		cancel();
		loading = false;
	}}
	onchange={handleChange}
/>
