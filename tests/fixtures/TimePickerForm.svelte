<script lang="ts">
	import { renEs, setRenLocale, TimePicker } from '../../src/lib';

	let { onchange }: { onchange?: (value: string) => void } = $props();
	let value = $state('09:07');

	setRenLocale({ locale: 'es-PE', messages: renEs });
</script>

<form>
	<label for="start-time">Hora de inicio</label>
	<TimePicker
		id="start-time"
		name="start"
		bind:value
		defaultValue="08:15"
		min="08:00"
		max="12:00"
		step={300}
		required
		{onchange}
	/>
</form>
<output>{value}</output>
<TimePicker />
