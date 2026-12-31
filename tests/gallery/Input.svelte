<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import { Input } from '../../src/lib';
</script>

<Input label="Name" placeholder="Ana" />
<Input label="Search" type="search" icon={Search} value="cable" clearable />
<Input label="Mail" type="email" error="It has no @" required />
<Input label="Code" hint="On the box" size="sm" />
<Input label="Large" size="xl" actionIcon={Search} actionLabel="Look" />
<Input aria-label="Bare" disabled value="Off" />
