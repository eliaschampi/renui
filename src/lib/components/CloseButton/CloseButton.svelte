<script lang="ts">
	import Glyph, { CROSS } from '../Icon/Glyph.svelte';
	import './CloseButton.css';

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
