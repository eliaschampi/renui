import type { InputProps } from '../Input';

/**
 * Native time field with a string value and native form constraints: type it, or
 * pick it from the clock, which offers only what `min`, `max` and `step` take.
 * Under a finger the clock opens the picker of the platform.
 */
export interface TimePickerProps extends Omit<
	InputProps,
	| 'type'
	| 'value'
	| 'defaultValue'
	| 'defaultvalue'
	| 'min'
	| 'max'
	| 'placeholder'
	| 'onchange'
	| 'width'
> {
	/** Bindable native time, usually `HH:MM`. Empty when unset. */
	value?: string;
	/** Native form reset value. */
	defaultValue?: string;
	/** Earliest time. A later value than max starts an overnight window. */
	min?: string;
	/** Latest time. An earlier value than min ends an overnight window. */
	max?: string;
	/** Native step in seconds, or `'any'`. The browser defaults to 60 seconds. */
	step?: number | 'any';
	/** Committed native time, including seconds when supported by the step. */
	onchange?: (value: string) => void;
}
