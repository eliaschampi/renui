<script lang="ts">
	import type { MessageProps } from './types';
	import './Message.css';

	const {
		align = 'start',
		variant,
		color,
		name,
		time,
		grouped = false,
		class: className,
		avatar,
		children,
		footer
	}: MessageProps = $props();

	const end = $derived(align === 'end');
	const accent = $derived(color ?? (end ? 'primary' : undefined));
</script>

<div
	class={[
		'ren-message',
		end && 'ren-message--end',
		`ren-message--${variant ?? (end ? 'filled' : 'soft')}`,
		grouped && 'ren-message--grouped',
		className
	]}
>
	{#if avatar}
		<div class="ren-message__avatar" aria-hidden={grouped || undefined}>
			{#if !grouped}{@render avatar()}{/if}
		</div>
	{/if}

	<div class="ren-message__content">
		{#if !grouped && (name || time)}
			<div class="ren-message__header">
				{#if name}<span class="ren-message__name">{name}</span>{/if}
				{#if time}<span>{time}</span>{/if}
			</div>
		{:else if grouped && name}
			<span class="ren-sr-only">{name}</span>
		{/if}

		<div
			class={[
				'ren-message__bubble',
				accent ? ['ren-tone', `ren-tone--${accent}`] : 'ren-message--neutral'
			]}
		>
			{@render children?.()}
		</div>

		{#if footer}
			<div class="ren-message__footer">{@render footer()}</div>
		{/if}
	</div>
</div>
