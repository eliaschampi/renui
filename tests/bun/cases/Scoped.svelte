<script lang="ts">
	const { on = true, ...rest }: { on?: boolean; [key: string]: unknown } =
		$props();
</script>

<div class={['box', { on }]}>
	<p>styled</p>
	<span>not styled</span>
	<em {...rest}>spread</em>
	<select name="a" value="x">
		<option value="x">worn by neither</option>
	</select>
	<select class="plain" value="y"><option value="y">by both</option></select>
	<i title="a > b" class="quoted">x</i><textarea value="z"></textarea>
	{#each [1, 2] as n}<b title="{n} > 1">{n}</b><u>{n}</u>{/each}
	<svelte:element this={'strong'} class={['x', on && 'y']}>
		dynamic
	</svelte:element>
</div>

<style>
	.box > p {
		color: red;
	}
	.on em,
	[name],
	.plain option,
	.quoted,
	b,
	strong {
		color: blue;
	}
</style>
