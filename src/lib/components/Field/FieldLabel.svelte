<script lang="ts">
	// Imported by a component, not the barrel: bundlers drop CSS imported by a
	// side-effect-free re-export module.
	import './field.css';
	import type { FieldLabelProps } from './types';

	const { for: htmlFor, label, required }: FieldLabelProps = $props();
</script>

<label
	for={htmlFor}
	class={['ren-field-label', required && 'ren-field-label--required']}
	>{label}</label
>

<style>
	.ren-field-label {
		inline-size: fit-content;
		margin-block-end: calc(var(--ren-space-2xs) + var(--ren-space-3xs));
		color: var(--ren-color-text);
		font-size: var(--ren-font-size-sm);
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-tight);
	}

	/* Seen, not read: the control already says that it is required. */
	.ren-field-label--required::after {
		content: '*' / '';
		margin-inline-start: var(--ren-space-2xs);
		color: var(--ren-color-danger);
	}
</style>
