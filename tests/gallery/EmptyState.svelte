<script lang="ts">
	import Inbox from '@lucide/svelte/icons/inbox';
	import { Button, EmptyState } from '../../src/lib';
</script>

<EmptyState
	title="Nothing yet"
	description="What you add shows here."
	icon={Inbox}
>
	{#snippet actions()}<Button>Add</Button>{/snippet}
</EmptyState>
<EmptyState title="Bare" />
