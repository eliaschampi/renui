<script lang="ts">
	import { RemoteSelect, Select } from '../../src/lib';

	const options = ['a', 'b', 'c'];
</script>

<Select label="Fruit" {options} value="b" clearable />
<Select label="Empty" {options} placeholder="Choose" error="Choose one" />
<RemoteSelect
	label="Remote"
	endpoint="/none"
	getOptionValue={(it: { id: string }) => it.id}
	getOptionLabel={(it) => it.id}
/>
