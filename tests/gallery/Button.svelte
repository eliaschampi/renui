<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import { Button } from '../../src/lib';

	const VARIANTS = ['filled', 'gradient', 'flat', 'border', 'ghost'] as const;
	const COLORS = [
		'primary',
		'secondary',
		'success',
		'warning',
		'danger',
		'info'
	] as const;
	const SIZES = ['sm', 'md', 'lg', 'xl'] as const;
</script>

{#each VARIANTS as variant (variant)}
	<p>
		{#each COLORS as color (color)}<Button {variant} {color}>
				Save
			</Button>{/each}
	</p>
{/each}
{#each SIZES as size (size)}<Button {size} icon={Plus}>Add</Button>{/each}
<Button>Default</Button>
<Button icon={Plus} aria-label="Add" />
<Button icon={Plus} iconAfter variant="border">After</Button>
<Button loading>Busy</Button>
<Button disabled>Off</Button>
<Button pressed variant="ghost">On</Button>
<Button href="#a" target="_blank" rel="noreferrer">Link</Button>
<Button href="#a" disabled>No link</Button>
<details><Button summary variant="flat">More</Button>Rest</details>
