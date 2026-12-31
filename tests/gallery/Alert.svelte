<script lang="ts">
	import { Alert } from '../../src/lib';

	const COLORS = [
		'primary',
		'secondary',
		'success',
		'warning',
		'danger',
		'info'
	] as const;
</script>

{#each COLORS as color (color)}
	<Alert {color} title="Saved">The draft is in the folder of the course.</Alert>
{/each}
<Alert closable icon={false}>Without an icon</Alert>
