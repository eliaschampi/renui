<script lang="ts">
	import { Button, Dropdown, DropdownItem } from '../../src/lib';

	let { onsubmit }: { onsubmit: (event: SubmitEvent) => void } = $props();
</script>

<form
	onsubmit={(event) => {
		event.preventDefault();
		onsubmit(event);
	}}
>
	<Dropdown open>
		{#snippet trigger(props)}
			<Button {...props}>Actions</Button>
		{/snippet}
		<DropdownItem submit>Save</DropdownItem>
	</Dropdown>
</form>
