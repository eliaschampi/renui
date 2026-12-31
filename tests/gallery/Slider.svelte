<script lang="ts">
	import { Slider } from '../../src/lib';
</script>

<Slider label="Volume" value={30} />
<Slider
	value={5}
	max={10}
	showValue
	size="lg"
	color="success"
	aria-label="Weight"
/>
<Slider value={50} disabled aria-label="Off" />
