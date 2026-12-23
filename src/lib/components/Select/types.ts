import type { RenColor, RenExtendedSize } from '../config';
import type { FieldError } from '../Field';

export type SelectValue = string | number | Record<string, unknown>;

export interface SelectOption {
	value: SelectValue | null;
	label: string;
	disabled?: boolean;
	/** Extra data travels with the option untouched */
	[key: string]: unknown;
}

/** An option object, or a primitive used as both value and label. */
export type SelectOptionInput = SelectOption | string | number;

export type SelectSize = RenExtendedSize;
export type SelectSearchMode = 'client' | 'server';

export interface SelectProps {
	/** Id of the combobox input, to point a `<label for>` at it */
	id?: string;
	/** Selected value (bindable); objects compare structurally */
	value?: SelectValue | null;
	options?: SelectOptionInput[];
	/** @default locale "Select…" */
	placeholder?: string;
	/** Submits the value (objects as JSON) through a hidden input */
	name?: string;
	/** Name of the field, written inside it above the value */
	label?: string;
	/** Accessible name when no visible label is present */
	'aria-label'?: string;
	/** @default 'md' */
	size?: SelectSize;
	/** Accent while focused @default 'primary' */
	color?: RenColor;
	disabled?: boolean;
	required?: boolean;
	/** Type to filter the options */
	searchable?: boolean;
	/** `server` leaves filtering to `onsearch` (see RemoteSelect) */
	searchMode?: SelectSearchMode;
	/** Invalid state; a string is also shown as the message */
	error?: FieldError;
	/** Helper text below the field; an error message replaces it */
	hint?: string;
	/** Shown when no option matches @default locale "No options available" */
	noDataText?: string;
	/** CSS width of the field @default '100%' */
	width?: string;
	/** Show a clear button while a value is selected @default true, unless `required` */
	clearable?: boolean;
	/** Shows a spinner and blocks selection */
	loading?: boolean;
	class?: string;
	onchange?: (value: SelectValue | null) => void;
	onopen?: () => void;
	onclose?: () => void;
	/** Query typed in searchable mode */
	onsearch?: (query: string) => void;
}

export type RemoteSelectSearchParamValue =
	string | number | boolean | null | undefined;
export type RemoteSelectSearchParams = Record<
	string,
	RemoteSelectSearchParamValue
>;

type RemoteSelectFieldProps = Pick<
	SelectProps,
	| 'id'
	| 'label'
	| 'placeholder'
	| 'name'
	| 'aria-label'
	| 'size'
	| 'color'
	| 'disabled'
	| 'required'
	| 'clearable'
	| 'error'
	| 'hint'
	| 'width'
	| 'class'
>;

export interface RemoteSelectProps<TItem> extends RemoteSelectFieldProps {
	/** Selected option value (bindable) */
	value?: string;
	/** Selected item (bindable); its label shows without a search */
	selected?: TItem | null;
	/** GET endpoint answering `{ items: TItem[] }` (or `{ message }` on error) */
	endpoint: string;
	/** Characters required before searching @default 1 */
	minQueryLength?: number;
	/** Delay before a request @default 250 */
	debounceMs?: number;
	/** Sent as the `limit` parameter @default 20 */
	limit?: number;
	/** Query parameter name @default 'q' */
	searchParam?: string;
	noResultsText?: string;
	/** Shown when a request fails without a server `message` */
	errorMessageFallback?: string;
	getOptionValue: (item: TItem) => string;
	getOptionLabel: (item: TItem) => string;
	getOptionDisabled?: (item: TItem) => boolean;
	/** Extra query parameters, read on every request */
	getSearchParams?: () => RemoteSelectSearchParams;
	onchange?: (item: TItem | null) => void;
}
