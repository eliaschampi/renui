<script lang="ts">
	import { Button, Table } from '../../src/lib';

	const people = ['Ana', 'Bruno', 'Karina'].map((name, id) => ({
		id,
		name,
		city: 'Cusco'
	}));
</script>

<Table data={people}>
	{#snippet thead()}<th>Name</th><th>City</th><th></th>{/snippet}
	{#snippet row({ row })}
		<td>{row.name}</td><td>{row.city}</td><td
			><Button size="sm">Edit</Button></td
		>
	{/snippet}
</Table>
<Table
	data={people}
	compact
	stripe
	search
	pagination
	itemsPerPage={2}
	selectable
/>
<Table data={[]} noDataText="Nobody" />
