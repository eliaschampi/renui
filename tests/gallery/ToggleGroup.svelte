<script lang="ts">
	import { ToggleGroup } from '../../src/lib';

	const options = ['a', 'b', 'c'].map((value) => ({ value, label: value }));
</script>

<ToggleGroup {options} value={['a', 'c']} />
<ToggleGroup {options} size="md" orientation="vertical" color="success" />
