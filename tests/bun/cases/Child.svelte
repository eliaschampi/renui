<script lang="ts">
	import { getContext, type Snippet } from 'svelte';

	let {
		text,
		value = $bindable(0),
		onpress,
		head,
		children
	}: {
		text: string;
		value?: number;
		onpress?: () => void;
		head?: Snippet<[string]>;
		children?: Snippet;
	} = $props();
	const depth = getContext<number | undefined>('depth');
	let node: HTMLElement | undefined = $state();
</script>

<button bind:this={node} onclick={onpress} disabled={!onpress}>
	{@render head?.(text)}
	{text}
	{value}
	{depth}
	{@render children?.()}
</button>
