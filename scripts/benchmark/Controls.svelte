<script>
	import { Button, Card, Chip, Progress, Slider } from '@renui/svelte';

	const COLORS = [
		'primary',
		'secondary',
		'success',
		'warning',
		'danger',
		'info'
	];

	export const steps = {
		update() {
			for (const input of document.querySelectorAll('input[type="range"]')) {
				input.value = '75';
				input.dispatchEvent(new Event('input', { bubbles: true }));
			}
		}
	};
</script>

<div
	style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 1rem; padding: 1rem"
>
	{#each { length: 60 }, i}
		{@const color = COLORS[i % 6]}
		<Card>
			<Button {color}>Action {i}</Button>
			<Chip {color}>Status</Chip>
			<Progress value={25} {color} />
			<Slider value={25} label="Level" {color} />
		</Card>
	{/each}
</div>
