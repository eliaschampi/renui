<script lang="ts">
	import { Avatar } from '../../src/lib';

	import { PICTURE } from './picture';

	const SIZES = ['sm', 'md', 'lg', 'xl'] as const;
</script>

{#each SIZES as size (size)}<Avatar name="Ana Quispe" {size} />{/each}
<Avatar src={PICTURE} alt="Ana" color="success" />
<Avatar />
