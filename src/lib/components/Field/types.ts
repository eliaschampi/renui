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
	/** The whole field, for what has to know if a press falls in it */
	root?: HTMLDivElement;
	label?: string;
	required?: boolean | null;
	disabled?: boolean | null;
	error?: FieldError;
	hint?: string;
	/** Ids that describe the control besides the message */
	describedBy?: string | null;
	size: RenExtendedSize;
	color: RenColor;
	width?: string;
	class?: ClassValue;
	children: Snippet<[FieldControlProps]>;
}

export interface FormProxyProps {
	name: string;
	value: string;
	required: boolean;
	disabled: boolean;
	/** Moves the focus to what stands for the value on screen */
	onfocus: () => void;
}

export interface FieldLabelProps {
	/** Id of the labelled control */
	for: string;
	label: string;
	/** Adds a decorative marker; the control carries the native requirement */
	required?: boolean | null;
}

export interface FieldMessageProps {
	/** Referenced by the control's aria-describedby while text is shown */
	id: string;
	/** Validation message; replaces the hint while present */
	error?: string;
	hint?: string;
}
