<script lang="ts">
	import { DashboardDonutChart } from '../../src/lib';

	const data = [
		{ key: 'a', label: 'Sold', value: 60, color: 'success' as const },
		{ key: 'b', label: 'Held', value: 30, color: 'warning' as const },
		{ key: 'c', label: 'Lost', value: 10, color: 'danger' as const }
	];
</script>

<DashboardDonutChart
	{data}
	centerLabel="Total"
	centerValue="100"
	aria-label="Stock"
/>
