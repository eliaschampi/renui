<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import { Button, Dropdown, DropdownItem } from '../../src/lib';
</script>

<Dropdown open>
	{#snippet trigger(props)}<Button {...props}>Menu</Button>{/snippet}
	<DropdownItem icon={Pencil}>Edit</DropdownItem>
	<DropdownItem href="#a" selected>Open</DropdownItem>
	<DropdownItem color="danger" disabled>Delete</DropdownItem>
</Dropdown>
