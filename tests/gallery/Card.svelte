<script lang="ts">
	import Users from '@lucide/svelte/icons/users';
	import { Button, Card } from '../../src/lib';

	import { PICTURE } from './picture';
</script>

<Card title="Course" eyebrow="New" description="Twelve lessons" icon={Users}>
	{#snippet actions()}<Button size="sm" variant="ghost">Edit</Button>{/snippet}
	<p>What it holds.</p>
	{#snippet footer()}Until June{/snippet}
</Card>
<Card
	title="Linked"
	href="#a"
	image={PICTURE}
	imageAlt="Cover"
	imageHeight={90}
/>
<Card title="Pressed" icon={Users} color="success" onclick={() => {}} />
<Card title="Chosen" selected level={2}>In use</Card>
<Card title="Lit" lit color="info">Light</Card>
<Card href="#b" spaced={false}>Only content</Card>
<Card
	>{#snippet header()}Own header{/snippet}{#snippet media()}Own media{/snippet}</Card
>
