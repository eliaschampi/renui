<script lang="ts">
	import {
		Button,
		Chip,
		Dropdown,
		DropdownItem,
		NumberInput,
		Switch
	} from '@renui/svelte';
	import type { Product } from './products';

	const { items }: { items: Pick<Product, 'id' | 'name' | 'price'>[] } =
		$props();

	const amounts = $state<Record<number, number>>({});
	let gift = $state(false);
	let coupons = $state(0);
	let order = $state<'name' | 'price'>('name');

	const count = $derived(Object.values(amounts).reduce((a, b) => a + b, 0));
	const total = $derived(
		items.reduce((sum, { id, price }) => sum + price * (amounts[id] ?? 0), 0)
	);
	const shown = $derived(
		[...items].sort((a, b) =>
			order === 'price' ? a.price - b.price : a.name.localeCompare(b.name)
		)
	);

	function add(id: number): void {
		amounts[id] = (amounts[id] ?? 0) + 1;
	}
</script>

<section aria-label="Cart">
	<Chip color="primary">{count} in the cart</Chip>
	<output>S/ {total.toFixed(2)}</output>
	<Switch label="It is a gift" bind:checked={gift} />
	<Dropdown>
		{#snippet trigger(props)}
			<Button {...props} variant="border">Sort</Button>
		{/snippet}
		<DropdownItem onclick={() => (order = 'name')}>Name</DropdownItem>
		<DropdownItem onclick={() => (order = 'price')}>Price</DropdownItem>
	</Dropdown>
	<ul>
		{#each shown as { id, name } (id)}
			<li>
				{name}
				<Button size="sm" onclick={() => add(id)}>Add</Button>
			</li>
		{/each}
	</ul>
	{#if count}
		<NumberInput label="Coupons" bind:value={coupons} min={0} max={5} />
		<Button type="submit">Pay {gift ? 'and wrap' : ''}</Button>
	{/if}
</section>
