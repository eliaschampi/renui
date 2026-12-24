<script>
	import { Card, DashboardBarChart, DashboardChart } from '@renui/svelte';

	const YEAR = Array.from({ length: 365 }, (_, day) => ({
		label: `Day ${day + 1}`,
		value: Math.round(500 + 300 * Math.sin(day / 20) + (day % 7) * 20)
	}));

	export const steps = {
		/** A pointer crosses each plot in ten frames. */
		async follow() {
			for (const plot of document.querySelectorAll('svg[role="img"]')) {
				const { x, y, width, height } = plot.getBoundingClientRect();
				for (let part = 1; part <= 10; part++) {
					const at = [x + (width * part) / 11, y + height / 2];
					document.elementFromPoint(...at).dispatchEvent(
						new PointerEvent('pointermove', {
							bubbles: true,
							clientX: at[0],
							clientY: at[1],
							pointerType: 'mouse'
						})
					);
					await new Promise(requestAnimationFrame);
				}
			}
		}
	};
</script>

<div
	style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; padding: 1rem"
>
	<Card><DashboardChart data={YEAR} aria-label="A line" /></Card>
	<Card><DashboardBarChart data={YEAR} aria-label="Bars" /></Card>
</div>
