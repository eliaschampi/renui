<script module lang="ts">
	import type { RenColor } from '../config';
	import type { StatusIndicatorStatus } from './types';

	/** The tone each state shines in; the ones left out are off. */
	const TONES: Partial<Record<StatusIndicatorStatus, RenColor>> = {
		active: 'success',
		pending: 'warning',
		primary: 'primary',
		secondary: 'secondary',
		success: 'success',
		warning: 'warning',
		danger: 'danger',
		info: 'info'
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

	const tone = $derived(
		TONES[active === undefined ? status : active ? 'active' : 'inactive']
	);
</script>

<span
	class={[
		'ren-status-indicator',
		tone && `ren-status-indicator--on ren-tone ren-tone--${tone}`,
		pulse && 'ren-status-indicator--pulse',
		className
	]}
	role={tooltip ? 'img' : undefined}
	aria-label={tooltip || undefined}
	aria-hidden={tooltip ? undefined : 'true'}
	title={tooltip || undefined}
></span>

<style>
	/* The bead of a radio, a size smaller: hollow while it is off, so the state
	   does not hang on a color. */
	.ren-status-indicator {
		position: relative;
		display: inline-block;
		flex-shrink: 0;
		inline-size: var(--ren-space-sm);
		block-size: var(--ren-space-sm);
		border-radius: var(--ren-radius-full);

		&::before,
		&::after {
			position: absolute;
			inset: 0;
			border: var(--ren-icon-stroke) solid var(--ren-color-text-light);
			border-radius: inherit;
		}

		&::after {
			content: '';
		}
	}

	.ren-status-indicator--on {
		forced-color-adjust: none;
		box-shadow: 0 0 0 calc(var(--ren-space-2xs) * 0.75) var(--ren-tone-halo);

		&::before,
		&::after {
			border: 0;
		}

		&::after {
			background: var(--ren-bead);
		}
	}

	/* A ring leaves from under the bead: it is live. */
	.ren-status-indicator--pulse::before {
		content: '';
		background: var(--ren-control-solid);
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
