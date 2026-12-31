<script lang="ts">
	import { say } from './counter.svelte';
	const { items, name }: { items: number[]; name: string } = $props();
</script>

{say(name, items)}
