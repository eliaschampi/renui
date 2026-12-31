<script lang="ts">
	import Glyph, { CHEVRONS } from '../Icon/Glyph.svelte';
	import Person from '../Person/Person.svelte';
	import type { SidebarHeaderProps } from './types';
	import './SidebarHeader.css';

	const {
		name,
		description,
		src,
		cover,
		trailing,
		class: className,
		...button
	}: SidebarHeaderProps = $props();

	const switches = $derived(Boolean(button.onclick || button.popovertarget));
</script>

{#snippet mark()}<Glyph d={CHEVRONS} />{/snippet}

<svelte:element
	this={switches ? 'button' : 'div'}
	class={[
		'ren-sidebar-header',
		switches && 'ren-sidebar-header--switch',
		cover && !switches && 'ren-sidebar-header--framed',
		className
	]}
	{...switches ? { type: 'button', ...button } : {}}
>
	{#if cover}
		<div class="ren-sidebar-header__cover">
			{#if typeof cover === 'string'}
				<img
					class="ren-sidebar-header__picture"
					src={cover}
					alt=""
					decoding="async"
				/>
			{:else}
				{@render cover()}
			{/if}
		</div>
	{/if}
	<Person
		{name}
		{description}
		{src}
		trailing={trailing ?? (switches ? mark : undefined)}
	/>
</svelte:element>
