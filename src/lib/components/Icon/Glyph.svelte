<script module lang="ts">
	// The marks of RenUI's own controls: Lucide's drawings (ISC), one path each on
	// its 24-unit grid.
	export const ARROW_DOWN = 'M12 5v14M19 12l-7 7-7-7';
	export const CALENDAR =
		'M8 2v4M16 2v4M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01';
	export const CHECK = 'M20 6 9 17l-5-5';
	export const CHEVRON_DOWN = 'm6 9 6 6 6-6';
	export const CHEVRON_LEFT = 'm15 18-6-6 6-6';
	export const CHEVRON_RIGHT = 'm9 18 6-6-6-6';
	export const CHEVRONS = 'm7 15 5 5 5-5M7 9l5-5 5 5';
	export const CLOCK = 'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z';
	export const CROSS = 'M18 6 6 18M6 6l12 12';
	export const MINUS = 'M5 12h14';
	export const PLUS = 'M5 12h14M12 5v14';
</script>

<script lang="ts">
	const { d }: { d: string } = $props();
</script>

<!-- Internal: static markup, so a mark costs a clone and not an icon component.
     It takes the size and the line of any other icon. -->
<svg
	class="ren-icon"
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<path {d} />
</svg>
