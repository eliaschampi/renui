<script lang="ts">
	import { SegmentedControl } from '../../src/lib';

	const options = ['a', 'b', 'c'].map((value) => ({ value, label: value }));
</script>

<SegmentedControl {options} value="b" />
<SegmentedControl {options} value="a" size="md" fullWidth color="success" />
<SegmentedControl {options} orientation="vertical" disabled />
