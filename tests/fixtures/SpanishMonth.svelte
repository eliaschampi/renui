<script lang="ts">
	import { DatePicker, renEs, setRenLocale } from '../../src/lib';

	let { value = $bindable('2026-11') }: { value?: string } = $props();

	setRenLocale({
		locale: 'es-PE',
		currency: 'PEN',
		timeZone: 'America/Lima',
		messages: renEs
	});
</script>

<DatePicker type="month" bind:value label="Mes" />
