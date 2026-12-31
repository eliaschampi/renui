<script lang="ts">
	import { say } from './counter.svelte';
	const { items }: { items: number[] } = $props();
</script>

{say(items)}
