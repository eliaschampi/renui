<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { loading: en.loading };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import type { LoadingProps } from './types';
	import './Loading.css';

	const {
		size = 'md',
		color = 'primary',
		text = '',
		class: className,
		children
	}: LoadingProps = $props();

	const i18n = useRenLocale(COPY);
</script>

<div
	class={[
		'ren-loading',
		size !== 'md' && `ren-loading--${size}`,
		`ren-tone ren-tone--${color}`,
		className
	]}
	role="status"
	aria-label={text || children ? undefined : i18n.t.loading}
>
	<span class="ren-spinner" aria-hidden="true"></span>

	{#if text || children}
		<span class="ren-loading__text">
			{#if children}{@render children()}{:else}{text}{/if}
		</span>
	{/if}
</div>
