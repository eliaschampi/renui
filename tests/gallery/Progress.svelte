<script lang="ts">
	import { Progress } from '../../src/lib';
</script>

<Progress value={40} label="Sent" showLabel />
<Progress value={100} color="success" size="xl" />
<Progress indeterminate aria-label="Working" />
