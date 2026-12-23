<script lang="ts">
	import Glyph, { CROSS } from '../Icon/Glyph.svelte';

	interface Props {
		/** Accessible name (localized by the owner) */
		label: string;
		onclick?: (event: MouseEvent) => void;
		class?: string;
	}

	const { label, onclick, class: className }: Props = $props();
</script>

<!-- Internal: the one dismiss control of alerts, toasts, dialogs and file rows. -->
<button
	type="button"
	class={['ren-close-button', className]}
	aria-label={label}
	{onclick}
>
	<Glyph d={CROSS} />
</button>

<style>
	.ren-close-button {
		--ren-icon-size: var(--ren-icon-sm);
		display: inline-grid;
		flex-shrink: 0;
		place-items: center;
		inline-size: var(--ren-control-height-sm);
		block-size: var(--ren-control-height-sm);
		padding: 0;
		background: transparent;
		border: 0;
		border-radius: var(--ren-radius-control);
		/* Follows the surface it sits on: tone ink on an alert, text elsewhere. */
		color: color-mix(in srgb, currentColor 70%, transparent);
		cursor: pointer;
		transition: var(--ren-transition-control);
	}

	.ren-close-button:hover {
		background: var(--ren-color-hover);
		color: inherit;
	}
</style>
