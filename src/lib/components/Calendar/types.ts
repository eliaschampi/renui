import type { RenColor } from '../config';

/** First weekday: 0 = Sunday … 6 = Saturday. */
export type CalendarWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Day grid (`YYYY-MM-DD`) or month grid (`YYYY-MM`). */
export type CalendarType = 'date' | 'month';

/**
 * Dates are `YYYY-MM-DD` strings and months are `YYYY-MM` strings, as native
 * date and month inputs use: zone-free, so a day or month renders the same on
 * the server and in every browser.
 */
export interface CalendarProps {
	/** Day grid (`YYYY-MM-DD`) or month grid (`YYYY-MM`) @default 'date' */
	type?: CalendarType;
	/** Selected date or month (bindable) */
	value?: string;
	/** Select a start–end span instead of one value */
	range?: boolean;
	/** Range start (bindable) */
	start?: string;
	/** Range end (bindable); written together with `start` */
	end?: string;
	/** Earliest selectable date (`YYYY-MM-DD`) or month (`YYYY-MM`) */
	min?: string;
	/** Latest selectable date (`YYYY-MM-DD`) or month (`YYYY-MM`) */
	max?: string;
	/** Excludes single days (`YYYY-MM-DD`) or months (`YYYY-MM`) */
	isDateDisabled?: (date: string) => boolean;
	/** @default the locale's first weekday */
	weekStart?: CalendarWeekday;
	/** Accent of the selection and today @default 'primary' */
	color?: RenColor;
	disabled?: boolean;
	/** Accessible name of the grid @default the month/year shown */
	'aria-label'?: string;
	class?: string;
	/** A date or month was chosen; in range mode, once both ends are set */
	onchange?: (value: string, end?: string) => void;
}
