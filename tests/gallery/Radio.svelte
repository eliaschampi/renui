<script lang="ts">
	import { Radio } from '../../src/lib';
</script>

{#each ['a', 'b'] as value (value)}<Radio
		group="a"
		{value}
		label="Choice {value}"
		name="one"
	/>{/each}
<Radio group="b" value="b" label="As a card" description="With detail" option />
<Radio group="c" value="d" label="Off" disabled />
