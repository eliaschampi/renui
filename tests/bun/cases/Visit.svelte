<script lang="ts">
	import { say, sign } from './counter.svelte';
	const { items, name }: { items: number[]; name: string } = $props();
</script>

{say(name, items)}, {sign(name)}.
