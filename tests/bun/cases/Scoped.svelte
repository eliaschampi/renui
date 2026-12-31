<script lang="ts">
	const { on = true, ...rest }: { on?: boolean; [key: string]: unknown } =
		$props();
</script>

<div class="box" class:on>
	<p>styled</p>
	<span>not styled</span>
	<em {...rest}>spread</em>
	<svelte:element this={'strong'} class={['x', on && 'y']}
		>dynamic</svelte:element
	>
</div>

<style>
	.box > p {
		color: red;
	}
	.on em,
	strong {
		color: blue;
	}
</style>
