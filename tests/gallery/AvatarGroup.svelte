<script lang="ts">
	import { AvatarGroup } from '../../src/lib';

	const items = ['Ana Quispe', 'Bruno Delgado', 'Karina Cusi', 'Luis Paz'].map(
		(name) => ({ name })
	);
</script>

<AvatarGroup {items} max={3} />
<AvatarGroup {items} size="lg" total={40} />
