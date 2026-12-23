<script>
	import {
		Avatar,
		Button,
		Card,
		Checkbox,
		Chip,
		Dropdown,
		DropdownItem,
		Input,
		Select,
		Table,
		Tooltip
	} from '@renui/svelte';

	const STATES = [
		['success', 'Paid'],
		['warning', 'Pending'],
		['danger', 'Overdue']
	];
	const OPTIONS = Array.from({ length: 40 }, (_, i) => ({
		value: i,
		label: `Option ${i}`
	}));
	const page = (first) =>
		Array.from({ length: 100 }, (_, i) => ({
			id: first + i,
			name: `Person ${first + i}`,
			amount: (first + i) * 12.5,
			state: STATES[(first + i) % 3]
		}));

	let rows = $state.raw(page(0));

	export const steps = {
		update() {
			rows = page(100);
		},
		open() {
			document.querySelector('[aria-haspopup="menu"]').click();
		}
	};
</script>

<Card>
	<div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem">
		{#each { length: 8 }, i}
			<Input label="Field {i}" value="Text {i}" />
			<Select label="Choice {i}" options={OPTIONS} value={i} />
			<Checkbox label="Check {i}" checked={i % 2 === 0} />
		{/each}
	</div>
</Card>

<Table data={rows} selectable hover aria-label="People">
	{#snippet thead()}
		<th>Name</th>
		<th>Amount</th>
		<th>State</th>
		<th>Actions</th>
	{/snippet}
	{#snippet row({ row })}
		<td><Avatar name={row.name} size="sm" /> {row.name}</td>
		<td>{row.amount}</td>
		<td><Chip color={row.state[0]}>{row.state[1]}</Chip></td>
		<td>
			<Tooltip text="Edit {row.name}">
				<Button size="sm" variant="ghost">Edit</Button>
			</Tooltip>
			<Dropdown>
				{#snippet trigger(props)}
					<Button {...props} size="sm" variant="ghost">More</Button>
				{/snippet}
				{#snippet content()}
					<DropdownItem>Open</DropdownItem>
					<DropdownItem>Duplicate</DropdownItem>
					<DropdownItem color="danger">Delete</DropdownItem>
				{/snippet}
			</Dropdown>
		</td>
	{/snippet}
</Table>
