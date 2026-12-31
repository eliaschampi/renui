<script lang="ts">
	import Tag from '@lucide/svelte/icons/tag';
	import { Chip } from '../../src/lib';

	const COLORS = [
		'primary',
		'secondary',
		'success',
		'warning',
		'danger',
		'info'
	] as const;
</script>

{#each COLORS as color (color)}<Chip {color}>New</Chip>{/each}
<Chip>Default</Chip>
<Chip size="md" icon={Tag}>Tagged</Chip>
<Chip closable>Gone</Chip>
<Chip onclick={() => {}}>Pressed</Chip>
