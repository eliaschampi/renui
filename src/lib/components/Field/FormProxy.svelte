<script lang="ts">
	import type { FormProxyProps } from './types';

	const { name, value, required, disabled, onfocus }: FormProxyProps = $props();
</script>

<!-- Internal: what a form reads from a control that shows something else. A hidden
     input cannot be validated, so `required` uses a visually hidden one that sends
     the focus to what people see. -->
{#if name || required}
	<input
		class="ren-sr-only"
		tabindex="-1"
		aria-hidden="true"
		{name}
		{value}
		{required}
		{disabled}
		oninvalid={onfocus}
	/>
{/if}
