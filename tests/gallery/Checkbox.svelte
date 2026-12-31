<script lang="ts">
	import { Checkbox } from '../../src/lib';
</script>

<Checkbox label="Off" />
<Checkbox label="On" checked />
<Checkbox label="Some" indeterminate />
<Checkbox label="Small" size="sm" color="success" checked />
<Checkbox label="Locked" disabled checked />
<Checkbox name="terms" value="yes" required>With <b>content</b></Checkbox>
