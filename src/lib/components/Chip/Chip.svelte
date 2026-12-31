<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { chipRemove: en.chipRemove };
</script>

<script lang="ts">
	import Glyph, { CROSS } from '../Icon/Glyph.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { useRenLocale } from '../../i18n';
	import type { ChipProps } from './types';
	import './Chip.css';

	const {
		color = 'primary',
		size = 'sm',
		icon,
		closable = false,
		class: className,
		children,
		closeLabel,
		onclose,
		onclick
	}: ChipProps = $props();

	const i18n = useRenLocale(COPY);
</script>

{#snippet content()}
	{#if icon}<Icon {icon} />{/if}
	<span class="ren-chip__text">{@render children?.()}</span>
{/snippet}

<!-- The action and the remove control are siblings, never nested. -->
<span
	class={[
		'ren-chip',
		`ren-tone ren-tone--${color}`,
		size === 'md' && 'ren-chip--md',
		onclick && 'ren-chip--interactive',
		className
	]}
>
	{#if onclick}
		<button type="button" class="ren-chip__action" {onclick}>
			{@render content()}
		</button>
	{:else}
		{@render content()}
	{/if}

	{#if closable}
		<button
			type="button"
			class="ren-chip__close"
			aria-label={closeLabel ?? i18n.t.chipRemove}
			onclick={(event) => {
				event.stopPropagation();
				onclose?.(event);
			}}
		>
			<Glyph d={CROSS} />
		</button>
	{/if}
</span>
