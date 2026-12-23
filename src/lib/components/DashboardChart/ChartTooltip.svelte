<script lang="ts">
	interface Row {
		key?: string;
		color: string;
		label?: string;
		value: string;
	}

	interface Props {
		id: string;
		/** Pointer position, or the center of the chart for the keyboard */
		at: { clientX: number; clientY: number };
		title: string;
		rows: Row[];
	}

	const { id, at, title, rows }: Props = $props();
</script>

<!-- Internal: the one readout of every Dashboard* chart. It hangs from a point,
     an empty anchor under the pointer. -->
<div
	class="ren-chart-pointer"
	style:left="{at.clientX}px"
	style:top="{at.clientY}px"
>
	<div
		{@attach (node: HTMLElement) => node.showPopover()}
		{id}
		class="ren-chart-tooltip"
		role="tooltip"
		popover="manual"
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
