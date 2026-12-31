<script lang="ts">
	import House from '@lucide/svelte/icons/house';
	import Users from '@lucide/svelte/icons/users';
	import { AppShell, SidebarHeader } from '../../src/lib';

	const items = [
		{ label: 'Home', href: '#home', icon: House, badge: 3 },
		{
			label: 'Cash',
			icon: Users,
			items: [{ label: 'Payments', href: '#pay', icon: Users, current: true }]
		}
	];
</script>

<AppShell {items} title="Payments">
	{#snippet header()}
		<SidebarHeader name="Ana Quispe" description="Owner" cover="Store" />
	{/snippet}
	{#snippet actions()}Actions{/snippet}
	<p>Content</p>
</AppShell>
