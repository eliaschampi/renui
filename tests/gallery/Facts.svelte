<script lang="ts">
	import Calendar from '@lucide/svelte/icons/calendar';
	import { Fact, Facts } from '../../src/lib';
</script>

<Facts>
	<Fact label="Due" value="S/ 250" icon={Calendar} />
	<Fact label="Paid" value={0} color="success" />
	<Fact label="Notes" value={null} />
	<Fact label="Open" value="Yes" onclick={() => {}} />
</Facts>
