<script lang="ts">
	import Users from '@lucide/svelte/icons/users';
	import { IconTile } from '../../src/lib';

	const SIZES = ['sm', 'md', 'lg', 'xl'] as const;
</script>

{#each SIZES as size (size)}<IconTile icon={Users} {size} color="info" />{/each}
