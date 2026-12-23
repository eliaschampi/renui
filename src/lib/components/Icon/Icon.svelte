<script module lang="ts">
	const SCALE = /^(xs|sm|md|lg|xl|2xl)$/;
	const ROLE = /^(primary|secondary|success|warning|danger|info)$/;

	function paint(color: string): string | undefined {
		if (color === 'inherit') return undefined;
		if (color === 'muted') return 'var(--ren-color-text-muted)';
		return ROLE.test(color) ? `var(--ren-color-${color})` : color;
	}
</script>

<script lang="ts">
	import { resolveIcon } from '../../utils/icons';
	import type { IconProps } from './types';

	const {
		icon,
		color = 'inherit',
		size,
		stroke,
		class: className = '',
		'aria-label': ariaLabel
	}: IconProps = $props();

	const Resolved = $derived(resolveIcon(icon));
	// Without a size it fits what holds it; color is inherited. Emit only overrides.
	const style = $derived.by(() => {
		const tint = paint(color);
		const rules = [
			size &&
				`--ren-icon-size: ${SCALE.test(size) ? `var(--ren-icon-${size})` : size}`,
			stroke && `--ren-icon-stroke: ${stroke}px`,
			tint && `--ren-icon-color: ${tint}`
		].filter(Boolean);
		return rules.length ? rules.join('; ') : undefined;
	});
</script>

{#if Resolved}
	<!-- Lucide hides the icon unless an aria-* key is present, so spread conditionally. -->
	<Resolved
		class={className ? `ren-icon ${className}` : 'ren-icon'}
		{style}
		{...ariaLabel ? { role: 'img', 'aria-label': ariaLabel } : {}}
	/>
{/if}
