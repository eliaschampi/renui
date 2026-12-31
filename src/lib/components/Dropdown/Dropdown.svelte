<script lang="ts">
	import MenuSurface from './MenuSurface.svelte';
	import type { DropdownProps, DropdownTriggerProps } from './types';

	let {
		open = $bindable(false),
		placement = 'bottom-start',
		size = 'md',
		disabled = false,
		'aria-label': ariaLabel,
		class: className,
		onopen,
		onclose,
		trigger,
		triggerContent,
		content,
		children
	}: DropdownProps = $props();

	let surface: MenuSurface | undefined = $state();

	const uid = $props.id();
	const triggerId = `ren-dropdown-trigger-${uid}`;
	const menuId = `ren-dropdown-menu-${uid}`;

	// Content rule (no double render): a trigger snippet frees `children` for the menu.
	const triggerBody = $derived(
		triggerContent ?? (content ? undefined : children)
	);
	const menuBody = $derived(
		content ?? (trigger || triggerContent ? children : undefined)
	);

	const triggerProps = $derived<DropdownTriggerProps>({
		id: triggerId,
		'aria-haspopup': 'menu',
		'aria-expanded': open,
		'aria-controls': menuId,
		// The browser toggles the menu, and knows the trigger is not "outside".
		popovertarget: menuId,
		disabled,
		onkeydown(event) {
			const { key } = event;
			if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
			event.preventDefault();
			surface?.openAt(key === 'ArrowDown' ? 'first' : 'last');
		}
	});
</script>

<div class={['ren-dropdown', 'ren-anchor', className]}>
	{#if trigger}
		{@render trigger(triggerProps)}
	{:else}
		<button
			type="button"
			class="ren-dropdown__trigger"
			aria-label={ariaLabel}
			{...triggerProps}
		>
			{@render triggerBody?.()}
		</button>
	{/if}

	<MenuSurface
		bind:this={surface}
		bind:open={() => open && !disabled, (next) => (open = next)}
		id={menuId}
		aria-labelledby={triggerId}
		{placement}
		{size}
		{onopen}
		{onclose}
	>
		{@render menuBody?.()}
	</MenuSurface>
</div>

<style>
	.ren-dropdown {
		position: relative;
		display: inline-flex;
		max-inline-size: 100%;
	}

	.ren-dropdown__trigger {
		display: inline-flex;
		align-items: center;
		min-inline-size: 0;
		padding: 0;
		background: none;
		border: 0;
		border-radius: var(--ren-radius-control);
		color: inherit;
		text-align: inherit;
		cursor: pointer;
	}

	.ren-dropdown__trigger:disabled {
		opacity: var(--ren-opacity-disabled);
		pointer-events: none;
	}
</style>
