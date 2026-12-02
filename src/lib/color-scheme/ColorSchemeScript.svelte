<script lang="ts">
	import { createColorSchemeBootScript } from './boot';
	import type { ColorSchemeScriptProps } from './types';

	let { storageKey, defaultPreference, nonce }: ColorSchemeScriptProps =
		$props();

	const script = $derived(
		createColorSchemeBootScript({ storageKey, defaultPreference })
	);
	const nonceAttr = $derived(
		nonce ? ` nonce="${nonce.replace(/"/g, '&quot;')}"` : ''
	);
</script>

<svelte:head>
	<!-- Split tag name so linters do not treat this markup as a real <script> block. -->
	{@html `<${'script'}${nonceAttr}>${script}</${'script'}>`}
</svelte:head>
