<script lang="ts">
	import { DashboardBarChart } from '../../src/lib';

	const data = [12, 40, 25, 31].map((value, i) => ({
		key: `${i}`,
		label: `Week ${i + 1}`,
		value
	}));
</script>

<DashboardBarChart {data} aria-label="Sales" />
<DashboardBarChart data={[]} />
