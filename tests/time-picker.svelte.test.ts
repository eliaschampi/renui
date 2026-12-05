import { flushSync, tick } from 'svelte';
import { afterEach, expect, it, vi } from 'vitest';
import { TimePicker } from '../src/lib';
import TimePickerForm from './fixtures/TimePickerForm.svelte';
import { cleanupRendered, render } from './helpers';

afterEach(cleanupRendered);

it('uses the native value, bounds, step and label in a bound form', async () => {
	const onchange = vi.fn();
	const target = render(TimePickerForm, { onchange });
	const input = target.querySelector<HTMLInputElement>('#start-time');
	expect(input?.type).toBe('time');
	if (!input) throw Error('Missing native time field');
	const form = target.querySelector('form')!;
	const output = target.querySelector('output')!;

	expect(input.labels?.[0]?.textContent).toBe('Hora de inicio');
	expect(input.hasAttribute('aria-label')).toBe(false);
	expect(
		target.querySelector('input[aria-label]')?.getAttribute('aria-label')
	).toBe('Selecciona una hora');
	expect(new FormData(form).get('start')).toBe('09:07');
	expect(input.validity.stepMismatch).toBe(true);

	input.value = '13:00';
	input.dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
	expect(input.validity.rangeOverflow).toBe(true);
	expect(onchange).not.toHaveBeenCalled();

	input.value = '10:25';
	input.dispatchEvent(new Event('input', { bubbles: true }));
	input.dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();
	expect(onchange).toHaveBeenCalledExactlyOnceWith('10:25');
	expect(output.value).toBe('10:25');
	expect(form.checkValidity()).toBe(true);

	target
		.querySelector<HTMLButtonElement>('button[aria-label="Limpiar"]')!
		.click();
	flushSync();
	expect(onchange).toHaveBeenLastCalledWith('');
	expect(output.value).toBe('');
	expect(input.validity.valueMissing).toBe(true);

	form.reset();
	await tick();
	expect(output.value).toBe('08:15');
	expect(new FormData(form).get('start')).toBe('08:15');
	expect(onchange).toHaveBeenCalledTimes(2);
});

it('starts empty and accepts a label or localized accessible name', () => {
	const empty = render(TimePicker, {});
	const input = empty.querySelector<HTMLInputElement>('input')!;
	expect(input.type).toBe('time');
	expect(input.value).toBe('');
	expect(input.getAttribute('aria-label')).toBe('Select a time');
	expect(empty.querySelector('[role="combobox"]')).toBeNull();

	const labelled = render(TimePicker, { label: 'Start' });
	expect(labelled.querySelector('label')?.textContent?.trim()).toBe('Start');
	expect(labelled.querySelector('input')?.hasAttribute('aria-label')).toBe(
		false
	);
});

it('uses the native default value when an initial value is omitted', () => {
	const target = render(TimePicker, { defaultValue: '09:07' });
	expect(target.querySelector('input')?.value).toBe('09:07');
});

it('preserves browser-provided seconds with a sub-minute step', () => {
	const onchange = vi.fn();
	const target = render(TimePicker, { step: 1, onchange });
	const input = target.querySelector<HTMLInputElement>('input')!;
	input.value = '09:07:12';
	input.dispatchEvent(new Event('input', { bubbles: true }));
	input.dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();

	expect(input.value).toBe('09:07:12');
	expect(onchange).toHaveBeenCalledExactlyOnceWith('09:07:12');
});
