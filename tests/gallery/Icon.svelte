<script lang="ts">
	import Users from '@lucide/svelte/icons/users';
	import { Icon } from '../../src/lib';

	const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
</script>

{#each SIZES as size (size)}<Icon icon={Users} {size} />{/each}
<Icon icon={Users} color="danger" stroke={3} aria-label="People" />
<Icon icon={Users} size="40px" color="muted" />
