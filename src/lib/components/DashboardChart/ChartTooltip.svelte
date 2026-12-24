<script lang="ts">
	interface Row {
		key?: string;
		color: string;
		label?: string;
		value: string;
	}

	interface Props {
		id: string;
		/** The point it speaks of, in shares of the drawing */
		at: { x: number; y: number };
		title: string;
		rows: Row[];
	}

	const { id, at, title, rows }: Props = $props();
</script>

<!-- Internal: the one readout of every Dashboard* chart. It hangs from the point
     being read, an empty anchor over the drawing, and says it aloud as it moves. -->
<div
	class="ren-chart-pointer"
	style:left="{at.x * 100}%"
	style:top="{at.y * 100}%"
>
	<div
		{@attach (node: HTMLElement) => node.showPopover()}
		{id}
		class="ren-chart-tooltip"
		role="tooltip"
		popover="manual"
		aria-live="polite"
	>
		<span class="ren-chart-tooltip__title">{title}</span>
		{#each rows as { key, color, label, value } (key)}
			<div class="ren-chart-tooltip__row">
				<span class="ren-chart-swatch" style:background={color}></span>
				{#if label}<span class="ren-chart-tooltip__label">{label}</span>{/if}
				<span class="ren-chart-tooltip__value">{value}</span>
			</div>
		{/each}
	</div>
</div>
