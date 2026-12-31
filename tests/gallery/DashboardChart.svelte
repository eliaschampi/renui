<script lang="ts">
	import { DashboardChart } from '../../src/lib';

	const data = [12, 40, 25, 31].map((value, i) => ({
		key: `${i}`,
		label: `Day ${i + 1}`,
		value
	}));
	const series = [
		{ key: 'a', label: 'In', color: 'primary' as const, data },
		{
			key: 'b',
			label: 'Out',
			color: 'danger' as const,
			data: data.map((it) => ({ ...it, value: 50 - it.value }))
		}
	];
</script>

<DashboardChart {data} aria-label="Visits" color="success" />
<DashboardChart {series} aria-label="Both" valueFormat="currency" />
