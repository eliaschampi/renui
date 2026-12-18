<script lang="ts">
	import type { MessageProps } from './types';

	const {
		align = 'start',
		variant,
		color,
		name,
		time,
		grouped = false,
		class: className = '',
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
				{#if time}<span class="ren-message__time">{time}</span>{/if}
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

<style>
	.ren-message {
		--ren-message-avatar-size: var(--ren-space-xl);
		--ren-message-max-inline-size: 80%;
		display: flex;
		align-items: flex-start;
		gap: var(--ren-space-xs);
		min-width: 0;
	}

	.ren-message--neutral {
		--ren-control-accent: var(--ren-color-border-strong);
		--ren-tone-soft: var(--ren-color-background-secondary);
		--ren-control-solid: var(--ren-color-surface-elevated);
		--ren-control-foreground: var(--ren-color-text);
	}

	.ren-message:not(:first-child) {
		margin-block-start: var(--ren-space-md);
	}

	.ren-message--grouped:not(:first-child) {
		margin-block-start: var(--ren-space-2xs);
	}

	.ren-message--end {
		flex-direction: row-reverse;
	}

	.ren-message__avatar {
		display: flex;
		flex: none;
		min-inline-size: var(--ren-message-avatar-size);
	}

	.ren-message__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--ren-space-2xs);
		min-width: 0;
		max-inline-size: var(--ren-message-max-inline-size);
	}

	.ren-message--end .ren-message__content {
		align-items: flex-end;
	}

	.ren-message__header,
	.ren-message__footer {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		gap: var(--ren-space-xs);
		padding-inline: var(--ren-space-2xs);
		font-size: var(--ren-font-size-xs);
		line-height: var(--ren-line-height-tight);
		color: var(--ren-color-text-muted);
	}

	.ren-message__name {
		font-weight: var(--ren-font-weight-semibold);
		color: var(--ren-color-text);
	}

	/* Bubble: one recipe; variants only choose fill, border and ink. */
	.ren-message__bubble {
		max-inline-size: 100%;
		padding: var(--ren-space-xs) var(--ren-space-sm);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-normal);
		color: var(--ren-color-text);
		overflow-wrap: anywhere;
		background: var(--ren-tone-soft);
		border: var(--ren-border-width-thin) solid
			color-mix(in srgb, var(--ren-control-accent) 18%, transparent);
		border-radius: var(--ren-radius-lg);
		/* The corner beside the sender stays tight, like a tail. */
		border-start-start-radius: var(--ren-radius-xs);
	}

	.ren-message--end .ren-message__bubble {
		border-start-start-radius: var(--ren-radius-lg);
		border-start-end-radius: var(--ren-radius-xs);
	}

	.ren-message--filled .ren-message__bubble {
		color: var(--ren-control-foreground);
		background: var(--ren-control-solid);
		border-color: transparent;
		box-shadow: var(--ren-shadow-sm);
	}

	.ren-message--filled .ren-message__bubble :global(a) {
		color: inherit;
	}

	.ren-message--outline .ren-message__bubble {
		background: transparent;
		border-color: color-mix(
			in srgb,
			var(--ren-control-accent) 45%,
			var(--ren-color-border)
		);
	}

	.ren-message--ghost {
		--ren-message-max-inline-size: 100%;
	}

	.ren-message--ghost .ren-message__content {
		flex: 1;
	}

	.ren-message--ghost .ren-message__bubble {
		padding: 0;
		background: none;
		border: none;
	}
</style>
