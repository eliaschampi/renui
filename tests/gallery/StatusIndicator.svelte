<script lang="ts">
	import { StatusIndicator } from '../../src/lib';

	const STATES = [
		'default',
		'active',
		'inactive',
		'pending',
		'success',
		'danger'
	] as const;
</script>

{#each STATES as status (status)}<StatusIndicator {status} />{/each}
<StatusIndicator active tooltip="Online" />
