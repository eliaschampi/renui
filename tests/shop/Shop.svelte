<script lang="ts">
	import '@renui/svelte/styles';
	import Search from '@lucide/svelte/icons/search';
	import {
		Button,
		Card,
		Chip,
		Heading,
		Image,
		Input,
		StatusIndicator
	} from '@renui/svelte';
	import Cart from './Cart.island.svelte';
	import type { Product } from './products';

	const { products }: { products: Product[] } = $props();
	const lead = $derived(
		products.slice(0, 5).map(({ id, name, price }) => ({ id, name, price }))
	);
</script>

<svelte:head>
	<title>Shop</title>
	<meta name="description" content="Earphones in Cusco" />
</svelte:head>

<main class="ren-page">
	<Heading level={1} title="Earphones" description="{products.length} models" />
	<form action="/search" role="search">
		<Input name="q" type="search" aria-label="Search" icon={Search} />
		<Button type="submit">Search</Button>
	</form>
	<Cart items={lead} />
	<div class="ren-grid">
		{#each products as { id, name, brand, offer, price, stock } (id)}
			<Card title={name} description={brand} href="/product/{id}">
				{#snippet media()}
					<Image src="/photos/{id}.svg" alt="" ratio="4/3" />
				{/snippet}
				{#if offer}<Chip color="success">Offer</Chip>{/if}
				<strong>S/ {price.toFixed(2)}</strong>
				<StatusIndicator status={stock ? 'success' : 'danger'} />
				{stock ? 'In stock' : 'Sold out'}
				<Button size="sm" variant="flat" href="/product/{id}">See</Button>
			</Card>
		{/each}
	</div>
</main>
