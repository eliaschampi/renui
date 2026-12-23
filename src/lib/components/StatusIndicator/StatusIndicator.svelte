<script module lang="ts">
	import type { StatusIndicatorStatus } from './types';

	const NEUTRAL = 'var(--ren-color-text-light)';
	const COLORS: Record<StatusIndicatorStatus, string> = {
		default: NEUTRAL,
		inactive: NEUTRAL,
		active: 'var(--ren-color-success)',
		pending: 'var(--ren-color-warning)',
		primary: 'var(--ren-color-primary)',
		secondary: 'var(--ren-color-secondary)',
		success: 'var(--ren-color-success)',
		warning: 'var(--ren-color-warning)',
		danger: 'var(--ren-color-danger)',
		info: 'var(--ren-color-info)'
	};
</script>

<script lang="ts">
	import type { StatusIndicatorProps } from './types';

	const {
		status = 'default',
		active,
		pulse = false,
		tooltip = '',
		class: className
	}: StatusIndicatorProps = $props();
</script>

<span
	class={[
		'ren-status-indicator',
		pulse && 'ren-status-indicator--pulse',
		className
	]}
	style:--ren-control-accent={COLORS[
		active === undefined ? status : active ? 'active' : 'inactive'
	]}
	role={tooltip ? 'img' : undefined}
	aria-label={tooltip || undefined}
	aria-hidden={tooltip ? undefined : 'true'}
	title={tooltip || undefined}
></span>

<style>
	.ren-status-indicator {
		position: relative;
		display: inline-block;
		flex-shrink: 0;
		inline-size: var(--ren-space-xs);
		block-size: var(--ren-space-xs);
		border-radius: var(--ren-radius-full);
		background: var(--ren-control-accent);
		transition: background-color var(--ren-duration-fast)
			var(--ren-easing-default);
	}

	/* A ring that leaves the dot: it is live. */
	.ren-status-indicator--pulse::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: inherit;
		animation: ren-status-pulse var(--ren-duration-pulse)
			var(--ren-easing-default) infinite;
	}

	@keyframes ren-status-pulse {
		from {
			opacity: 0.55;
		}

		70%,
		to {
			opacity: 0;
			scale: 2.75;
		}
	}
</style>
