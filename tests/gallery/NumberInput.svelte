<script lang="ts">
	import { NumberInput } from '../../src/lib';
</script>

<NumberInput label="Units" value={3} min={0} max={9} />
<NumberInput label="Off" value={0} disabled size="lg" />
<NumberInput label="Wrong" value={12} error="Too many" />
