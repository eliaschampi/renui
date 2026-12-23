import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import type { RenColor, RenExtendedSize } from '../config';

/**
 * Shared validation contract for form fields: `true` marks the field invalid,
 * a non-empty string also shows that message, and falsy values clear it.
 */
export type FieldError = boolean | string | null | undefined;

/** What the field tells its control: spread it on the native element. */
export interface FieldControlProps {
	id: string;
	'aria-invalid': true | undefined;
	'aria-describedby': string | undefined;
}

export interface FieldProps {
	/** Id of the control; the message takes its own from it */
	for: string;
	label?: string;
	disabled?: boolean | null;
	error?: FieldError;
	hint?: string;
	/** Ids that describe the control besides the message */
	describedBy?: string | null;
	size: RenExtendedSize;
	color: RenColor;
	width?: string;
	class?: ClassValue;
	/** The control, given its props and the name it writes before the native element */
	children: Snippet<[FieldControlProps, Snippet]>;
}
