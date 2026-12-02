/**
 * Cached `Intl` formatters. Constructing a formatter costs far more than
 * formatting, so instances are shared per locale + options.
 */
import { DATE_ONLY, MONTH_ONLY, parseDate, parseMonth } from './date';

/** Locale and currency used when an app sets none. */
export const DEFAULT_LOCALE = 'en-US';
export const DEFAULT_CURRENCY = 'USD';

// Bounded: request-derived locales must not grow a long-lived SSR process.
const CACHE_LIMIT = 100;
const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();

function cached<T>(
	cache: Map<string, T>,
	locale: string,
	options: object,
	create: () => T
): T {
	// Sorted keys: { a, b } and { b, a } share one formatter.
	// oxlint-disable-next-line unicorn/no-array-sort -- Object.keys returns a fresh array
	const key = `${locale}|${JSON.stringify(options, Object.keys(options).sort())}`;
	let formatter = cache.get(key);
	if (!formatter) {
		if (cache.size >= CACHE_LIMIT) cache.clear();
		cache.set(key, (formatter = create()));
	}
	return formatter;
}

/** Shared `Intl.NumberFormat` (numbers, currency, percent, compact). */
export function numberFormat(
	locale: string,
	options: Intl.NumberFormatOptions = {}
): Intl.NumberFormat {
	return cached(
		numberFormats,
		locale,
		options,
		() => new Intl.NumberFormat(locale, options)
	);
}

/** Shared `Intl.DateTimeFormat`. */
export function dateFormat(
	locale: string,
	options: Intl.DateTimeFormatOptions = {}
): Intl.DateTimeFormat {
	return cached(
		dateFormats,
		locale,
		options,
		() => new Intl.DateTimeFormat(locale, options)
	);
}

export type FormatNumberOptions = Intl.NumberFormatOptions & {
	/** BCP 47 tag. @default 'en-US' */
	locale?: string;
};

export type FormatDateOptions = Intl.DateTimeFormatOptions & {
	/** BCP 47 tag. @default 'en-US' */
	locale?: string;
};

/**
 * Format a number with a cached formatter.
 *
 * @example formatNumber(1250.5, { locale: 'es-PE', style: 'currency', currency: 'PEN' }) // "S/ 1,250.50"
 */
export function formatNumber(
	value: number,
	{ locale = DEFAULT_LOCALE, ...options }: FormatNumberOptions = {}
): string {
	return numberFormat(locale, options).format(value);
}

/**
 * Format a date; invalid input returns an empty string. Date-only (`YYYY-MM-DD`)
 * and month-only (`YYYY-MM`) strings are civil calendar values: they render the
 * same day or month in every zone, on the server and in the browser.
 */
export function formatDate(
	value: Date | string | number,
	{ locale = DEFAULT_LOCALE, ...options }: FormatDateOptions = {}
): string {
	if (
		typeof value === 'string' &&
		(DATE_ONLY.test(value) || MONTH_ONLY.test(value))
	) {
		const day = value.length > 7 ? parseDate(value) : parseMonth(value);
		if (!day) return '';
		value = day;
		options = { ...options, timeZone: 'UTC' };
	}
	const date = value instanceof Date ? value : new Date(value);
	return Number.isNaN(date.getTime())
		? ''
		: dateFormat(locale, options).format(date);
}
