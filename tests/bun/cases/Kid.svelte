<script>
	let { children, header, title, class: c, ...rest } = $props();
</script>

<div class={c} {...rest}>
	{title}[{@render header?.()}]{@render children?.()}
</div>
