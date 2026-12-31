<script lang="ts">
	import Icon from '../Icon/Icon.svelte';
	import type { IconTileProps } from './types';
	import './IconTile.css';

	const {
		icon,
		color = 'primary',
		size = 'md',
		class: className
	}: IconTileProps = $props();
</script>

<span
	class={[
		'ren-icon-tile',
		`ren-icon-tile--${size}`,
		`ren-tone ren-tone--${color}`,
		className
	]}
	aria-hidden="true"
>
	<Icon {icon} {size} />
</span>
