<script lang="ts">
	import '../../styles/disclosure.css';
	import Glyph, { CHEVRON_DOWN } from '../Icon/Glyph.svelte';
	import type { CollapseProps } from './types';

	let {
		title = '',
		open = $bindable(false),
		color = 'primary',
		size = 'md',
		name,
		disabled = false,
		class: className,
		children,
		ontoggle
	}: CollapseProps = $props();

	// `toggle` also reports what `open` asked for; only a person's press differs.
	function handleToggle(event: Event): void {
		const next = (event.currentTarget as HTMLDetailsElement).open;
		if (next === open) return;
		open = next;
		ontoggle?.(next);
	}
</script>

<!-- Native disclosure: it opens before hydration, find-in-page reaches inside
     and `name` keeps one open at a time. -->
<details
	class={[
		'ren-collapse ren-disclosure ren-surface',
		size !== 'md' && `ren-collapse--${size}`,
		`ren-tone ren-tone--${color}`,
		className
	]}
	{name}
	{open}
	ontoggle={handleToggle}
>
	<summary
		class="ren-collapse__trigger"
		aria-disabled={disabled || undefined}
		tabindex={disabled ? -1 : undefined}
	>
		<span class="ren-collapse__title">{title}</span>
		<Glyph d={CHEVRON_DOWN} />
	</summary>
	<div class="ren-disclosure__clip">
		<div class="ren-collapse__body">{@render children?.()}</div>
	</div>
</details>

<style>
	.ren-collapse {
		--ren-collapse-height: var(--ren-control-height-lg);
		--ren-collapse-pad: var(--ren-space-md);
		--ren-surface-radius-local: var(--ren-radius-panel);
		--ren-surface-shadow: none;
		overflow: hidden;
	}

	.ren-collapse--sm {
		--ren-collapse-height: var(--ren-control-height-md);
		--ren-collapse-pad: var(--ren-space-sm);
	}

	.ren-collapse--lg {
		--ren-collapse-height: var(--ren-control-height-xl);
	}

	:global(.ren-collapse) + .ren-collapse {
		margin-block-start: var(--ren-space-xs);
	}

	.ren-collapse__trigger {
		display: flex;
		align-items: center;
		gap: var(--ren-space-sm);
		min-block-size: var(--ren-collapse-height);
		padding: var(--ren-space-xs) var(--ren-collapse-pad);
		border-radius: inherit;
		transition: background-color var(--ren-duration-fast)
			var(--ren-easing-default);
	}

	.ren-collapse__trigger[aria-disabled] {
		opacity: var(--ren-opacity-disabled);
		pointer-events: none;
	}

	.ren-collapse__trigger:hover {
		background: var(--ren-color-hover);
	}

	.ren-collapse__title {
		flex: 1;
		min-inline-size: 0;
		font-weight: var(--ren-font-weight-medium);
		line-height: var(--ren-line-height-snug);
		overflow-wrap: anywhere;
	}

	.ren-collapse--sm .ren-collapse__title {
		font-size: var(--ren-font-size-sm);
	}

	.ren-collapse--lg .ren-collapse__title {
		font-size: var(--ren-font-size-lg);
	}

	.ren-collapse__trigger > :global(.ren-icon) {
		color: var(--ren-color-text-muted);
	}

	.ren-collapse[open] > .ren-collapse__trigger > :global(.ren-icon) {
		color: var(--ren-control-accent);
	}

	.ren-collapse__body {
		padding: var(--ren-space-2xs) var(--ren-collapse-pad)
			var(--ren-collapse-pad);
	}

	.ren-collapse--sm .ren-collapse__body {
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-normal);
	}
</style>
