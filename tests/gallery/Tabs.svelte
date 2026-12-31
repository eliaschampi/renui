<script lang="ts">
	import Users from '@lucide/svelte/icons/users';
	import { Tabs } from '../../src/lib';

	const tabs = [
		{ value: 'a', label: 'First' },
		{ value: 'b', label: 'Second', icon: Users },
		{ value: 'c', label: 'Off', disabled: true }
	];
</script>

<Tabs {tabs} value="b" />
<Tabs {tabs} orientation="vertical" color="success" />
