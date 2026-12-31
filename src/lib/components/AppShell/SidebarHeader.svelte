<script lang="ts">
	import Glyph, { CHEVRONS } from '../Icon/Glyph.svelte';
	import Person from '../Person/Person.svelte';
	import type { SidebarHeaderProps } from './types';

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
	class={['ren-sidebar-header', className]}
	{...switches ? { type: 'button', ...button } : {}}
>
	{#if cover}
		<div class="ren-sidebar-header__cover">
			{#if typeof cover === 'string'}
				<img src={cover} alt="" decoding="async" />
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

<style>
	/* The button of a switcher is the whole of it, its padding outside the column. */
	button.ren-sidebar-header {
		--ren-icon-size: var(--ren-icon-sm);
		inline-size: calc(100% + 2 * var(--ren-space-2xs));
		margin: calc(var(--ren-space-2xs) * -1);
		padding: var(--ren-space-2xs);
		background: none;
		border: 0;
		border-radius: var(--ren-radius-control);
		text-align: start;
		cursor: pointer;
		transition: background-color var(--ren-duration-fast)
			var(--ren-easing-default);
	}

	button.ren-sidebar-header:hover {
		background: var(--ren-color-hover);
	}

	:global(.ren-dropdown:has(> button.ren-sidebar-header)) {
		display: flex;
	}

	/* Whose the app is reads whole, on two lines when it takes them. */
	.ren-sidebar-header :global(.ren-identity__text > span) {
		white-space: normal;
	}

	.ren-sidebar-header__cover {
		block-size: var(--ren-space-5xl);
		border-radius: var(--ren-radius-panel);
		overflow: hidden;
	}

	button.ren-sidebar-header .ren-sidebar-header__cover {
		margin-block-end: var(--ren-space-sm);
	}

	.ren-sidebar-header__cover img {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}

	/* A cover frames the account. Keep switchers and the rail compact. */
	@container (width >= 8rem) {
		div.ren-sidebar-header > .ren-sidebar-header__cover + :global(.ren-person) {
			flex-direction: column;
			gap: var(--ren-space-xs);
			margin-block-start: calc(-1 * var(--ren-space-xl));
			text-align: center;
		}

		div.ren-sidebar-header
			> .ren-sidebar-header__cover
			+ :global(.ren-person .ren-avatar) {
			--ren-portrait-size: calc(var(--ren-space-4xl) - var(--ren-space-xs));
			inline-size: var(--ren-portrait-size);
			block-size: var(--ren-portrait-size);
			font-size: var(--ren-font-size-2xl);
			outline: var(--ren-space-2xs) solid var(--ren-color-surface);
		}

		.ren-sidebar-header__cover + :global(.ren-person .ren-identity__text) {
			max-inline-size: 100%;
		}
	}

	/* On the rail there is room for the face; its name is still read out. */
	@container (width < 8rem) {
		.ren-sidebar-header {
			display: grid;
			justify-items: center;
		}

		.ren-sidebar-header__cover,
		.ren-sidebar-header :global(.ren-identity__end) {
			display: none;
		}

		.ren-sidebar-header :global(.ren-identity__text) {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
</style>
