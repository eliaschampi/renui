<script lang="ts">
	import { Input } from '@renui/svelte';
	import Box from './Box.island.svelte';

	const { who, data }: { who: string; data?: unknown } = $props();
</script>

<Input label="Page" />
<Box {who} {data} />
<Box who="same" />

<style>
	:global(body) {
		margin: 0;
	}
</style>
