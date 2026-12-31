<script lang="ts">
	import { DatePicker } from '../../src/lib';
</script>

<DatePicker label="Due" value="2026-11-19" clearable />
<DatePicker
	label="Stay"
	range
	start="2026-11-10"
	end="2026-11-19"
	hint="Nights"
/>
