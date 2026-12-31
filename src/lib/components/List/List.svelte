<script lang="ts">
	import { walkRows } from '../../utils/roving';
	import type { ListProps } from './types';
	import './List.css';

	const {
		size = 'md',
		color = 'primary',
		disabled = false,
		maxHeight,
		class: className,
		children
	}: ListProps = $props();
</script>

<!-- role="list" keeps list semantics in Safari once list-style is removed. -->
<ul
	class={[
		'ren-list',
		size === 'sm' && 'ren-list--sm',
		maxHeight && `ren-list--max-${maxHeight} ren-scroll-contain`,
		`ren-tone ren-tone--${color}`,
		className
	]}
	role="list"
	inert={disabled || undefined}
	{@attach walkRows}
>
	{@render children?.()}
</ul>
