<script module lang="ts">
	export { formProxy };
</script>

<!-- What a form reads from a control that shows something else. A hidden input
     cannot be validated, so `required` uses a visually hidden one that sends the
     focus to what people see. -->
{#snippet formProxy(
	name: string,
	value: string,
	required: boolean,
	disabled: boolean,
	shown: HTMLElement | undefined
)}
	{#if name || required}
		<input
			class="ren-sr-only"
			tabindex="-1"
			aria-hidden="true"
			{name}
			{value}
			{required}
			{disabled}
			oninvalid={() => shown?.focus()}
		/>
	{/if}
{/snippet}
