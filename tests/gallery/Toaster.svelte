<script lang="ts">
	import { createToaster, Toaster } from '../../src/lib';

	const toaster = createToaster({ duration: 0 });
	toaster.show({ title: 'Saved', message: 'It is in the folder' });
</script>

<Toaster {toaster} />
