<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { loading: en.loading };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import type { LoadingProps } from './types';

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

<style>
	.ren-loading {
		--ren-spinner-size: var(--ren-space-xl);
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--ren-space-sm);
		color: var(--ren-control-accent);
	}

	.ren-loading__text {
		font-size: var(--ren-font-size-sm);
		font-weight: var(--ren-font-weight-medium);
		color: var(--ren-color-text-muted);
		text-align: center;
		line-height: var(--ren-line-height-normal);
	}

	.ren-loading--sm {
		--ren-spinner-size: var(--ren-space-lg);
		gap: var(--ren-space-xs);
	}

	.ren-loading--lg {
		--ren-spinner-size: var(--ren-space-3xl);
		gap: var(--ren-space-md);
	}
</style>
