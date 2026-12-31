<script lang="ts">
	import '../../styles/disclosure.css';
	import Glyph, { CHEVRON_DOWN } from '../Icon/Glyph.svelte';
	import type { CollapseProps } from './types';
	import './Collapse.css';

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
