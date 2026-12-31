<script lang="ts">
	import '@renui/svelte/styles/tokens.base.css';
	import '@renui/svelte/styles/base.css';
	import { Button, Card } from '@renui/svelte';

	const { name }: { name: string } = $props();
</script>

<svelte:head><title>About {name}</title></svelte:head>

<main>
	<Card title={name}><Button href="/">Shop</Button></Card>
	<p>Open every day</p>
</main>

<style>
	p {
		font-style: italic;
	}
</style>
