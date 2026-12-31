<script lang="ts">
	import '../../styles/option.css';
	import Glyph, { CHECK } from '../Icon/Glyph.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { useMenuClose } from './MenuSurface.svelte';
	import type { DropdownItemProps } from './types';

	const {
		children,
		icon,
		href,
		color,
		disabled = false,
		submit = false,
		selected,
		class: className,
		onclick
	}: DropdownItemProps = $props();

	const close = useMenuClose();

	function handleClick(event: MouseEvent): void {
		if (disabled) {
			event.preventDefault();
			return;
		}
		onclick?.(event);
		// The item outlives the exit transition, so a link or a submit still works.
		if (!event.defaultPrevented) close?.();
	}

	function handleLinkKeydown(event: KeyboardEvent): void {
		if (event.key !== ' ') return;
		event.preventDefault();
		if (!disabled) (event.currentTarget as HTMLAnchorElement).click();
	}
</script>

<svelte:element
	this={href ? 'a' : 'button'}
	href={disabled ? undefined : href}
	type={href ? undefined : submit ? 'submit' : 'button'}
	disabled={href ? undefined : disabled}
	class={['ren-option', color && `ren-tone ren-tone--${color}`, className]}
	role={selected === undefined ? 'menuitem' : 'menuitemradio'}
	aria-checked={selected}
	aria-disabled={disabled || undefined}
	tabindex="-1"
	onclick={handleClick}
	onkeydown={href ? handleLinkKeydown : undefined}
>
	{#if icon}<Icon {icon} />{/if}
	<span class="ren-option__label ren-dropdown-item">{@render children?.()}</span
	>
	{#if selected}<Glyph d={CHECK} />{/if}
</svelte:element>

<style>
	/* Room for a badge or a shortcut at the end of the row. */
	.ren-dropdown-item {
		display: flex;
		align-items: center;
		gap: var(--ren-space-lg);
	}

	/* A detail goes under the name, over the whole width. */
	.ren-dropdown-item:has(> :global(small)) {
		flex-wrap: wrap;
		row-gap: 0;
	}

	.ren-dropdown-item > :global(small) {
		flex-basis: 100%;
	}
</style>
