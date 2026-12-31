<script lang="ts">
	import { Button, Dialog } from '../../src/lib';
</script>

<Dialog open title="Edit">
	<p>What it asks.</p>
	{#snippet footer()}<Button>Save</Button>{/snippet}
</Dialog>
