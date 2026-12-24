<script>
	import { Button, Card, Chip, Image } from '@renui/svelte';

	/** A picture of its own that no network serves. */
	const picture = (i) =>
		`data:image/svg+xml,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><path fill="hsl(${(i * 47) % 360} 60% 70%)" d="M0 0h4v3H0z"/></svg>`
		)}`;

	export const steps = {
		async scroll() {
			for (let screen = 1; screen <= 10; screen++) {
				scrollTo({ top: screen * innerHeight, behavior: 'instant' });
				await new Promise(requestAnimationFrame);
			}
		}
	};
</script>

<div
	style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; padding: 1rem"
>
	{#each { length: 160 }, i}
		<Card title="Product {i}" description="$ {i * 3 + 20}" href="#{i}">
			{#snippet media()}
				<Image src={picture(i)} alt="" ratio="4/3" />
			{/snippet}
			<Chip color="success">New</Chip>
			<Button size="sm" variant="flat">Add</Button>
		</Card>
	{/each}
</div>
