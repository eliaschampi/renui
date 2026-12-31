<script lang="ts">
	import type { FieldsetProps } from './types';
	import './Fieldset.css';

	const { legend = '', class: className, children }: FieldsetProps = $props();
</script>

<fieldset class={['ren-fieldset', className]}>
	{#if legend}
		<legend class="ren-fieldset__legend">{legend}</legend>
	{/if}
	<div class="ren-fieldset__content">
		{@render children?.()}
	</div>
</fieldset>
