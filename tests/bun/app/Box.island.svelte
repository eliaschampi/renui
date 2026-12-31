<script lang="ts">
	import { Input } from '@renui/svelte';
	import Inner from './Inner.island.svelte';

	const { who }: { who: string; data?: unknown } = $props();
</script>

<Input label="Name of {who}" value={who} />
<Inner {who} />
