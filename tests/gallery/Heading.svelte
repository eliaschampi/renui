<script lang="ts">
	import Users from '@lucide/svelte/icons/users';
	import { Button, Heading } from '../../src/lib';

	const LEVELS = [1, 2, 3, 4] as const;
</script>

{#each LEVELS as level (level)}<Heading {level} title="Level {level}" />{/each}
<Heading level={1} title="Students" description="Twelve" icon={Users}>
	{#snippet actions()}<Button>Add</Button>{/snippet}
</Heading>
<Heading level={3} title="Group" icon={Users} color="success" size="lg" />
