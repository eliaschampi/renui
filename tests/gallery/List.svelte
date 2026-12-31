<script lang="ts">
	import Users from '@lucide/svelte/icons/users';
	import { List, ListHeader, ListItem } from '../../src/lib';
</script>

<ListHeader title="People" icon={Users} />
<List>
	<ListItem title="Ana" description="Owner" icon={Users} href="#a" />
	<ListItem title="Bruno" selected onclick={() => {}} />
	<ListItem title="Karina" disabled />
</List>
<List size="sm" maxHeight="sm" color="success">
	{#each { length: 12 }, i}<ListItem title="Row {i}" />{/each}
</List>
