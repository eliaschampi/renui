import { flushSync } from 'svelte';
import { afterEach, expect, it, vi } from 'vitest';
import { Input } from '../src/lib';
import { cleanupRendered, render } from './helpers';

afterEach(cleanupRendered);

it('associates external guidance and the field hint with a native time input', () => {
	const target = render(Input, {
		type: 'time' as const,
		label: 'Start',
		'aria-describedby': 'schedule-guidance',
		hint: 'Use local time'
	});
	const guidance = target.appendChild(document.createElement('p'));
	guidance.id = 'schedule-guidance';
	guidance.textContent = 'Record attendance for the selected day';
	const input = target.querySelector('input')!;
	const ids = input.getAttribute('aria-describedby')!.split(' ');
	expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
		'Record attendance for the selected day',
		'Use local time'
	]);
});

it('submits exact minutes, validates bounds and clears a required native time', () => {
	const onchange = vi.fn();
	const target = render(Input, {
		type: 'time' as const,
		value: '09:07',
		min: '08:00',
		max: '12:00',
		name: 'start',
		label: 'Start',
		required: true,
		clearable: true,
		onchange
	});
	const input = target.querySelector<HTMLInputElement>('input[type="time"]')!;
	const form = target.appendChild(document.createElement('form'));
	form.append(target.firstElementChild!);

	expect(input.labels?.[0]?.textContent).toContain('Start');
	expect(new FormData(form).get('start')).toBe('09:07');
	expect(form.checkValidity()).toBe(true);
	input.value = '13:00';
	input.dispatchEvent(new Event('input', { bubbles: true }));
	input.dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();
	expect(input.validity.rangeOverflow).toBe(true);
	expect(onchange).toHaveBeenCalledTimes(1);

	target
		.querySelector<HTMLButtonElement>('button[aria-label="Clear"]')!
		.click();
	flushSync();
	expect(new FormData(form).get('start')).toBe('');
	expect(input.validity.valueMissing).toBe(true);
	expect(onchange).toHaveBeenCalledTimes(2);
});
