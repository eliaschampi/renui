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
	import './StatusIndicator.css';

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
