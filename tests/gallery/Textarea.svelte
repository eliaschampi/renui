<script lang="ts">
	import { Textarea } from '../../src/lib';
</script>

<Textarea
	label="Notes"
	value="Two
lines"
	showCount
	maxlength={80}
/>
<Textarea label="Wrong" error="Too short" rows={5} size="lg" />
