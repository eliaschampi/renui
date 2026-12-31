<script lang="ts">
	import Users from '@lucide/svelte/icons/users';
	import { StatCard } from '../../src/lib';
</script>

<StatCard title="Sales" value={1250} icon={Users} description="This week" />
<StatCard title="Orders" value="12" color="success" href="#a" />
