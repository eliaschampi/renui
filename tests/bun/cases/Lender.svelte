<script>
	import { getContext, hasContext, setContext } from 'svelte';

	const { v, children } = $props();
	const a = getContext('a');
	// svelte-ignore state_referenced_locally
	if (v) setContext('a', v);
</script>

<i>{a}{hasContext('b')}{@render children?.()}</i>
