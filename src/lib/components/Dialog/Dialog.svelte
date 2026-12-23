<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { dialog: en.dialog, dialogClose: en.dialogClose };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import { createModal } from '../../utils/modal.svelte';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import type { DialogProps } from './types';

	let {
		open = $bindable(false),
		title = '',
		size = 'md',
		persistent = false,
		busy = false,
		fullScreen = false,
		class: className,
		onclose,
		onopen,
		onafteropen,
		onafterclose,
		children,
		header,
		footer
	}: DialogProps = $props();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const titleId = `ren-dialog-title-${uid}`;
	const held = $derived(persistent || busy);

	const modal = createModal({
		open: () => open,
		ondismiss: close,
		persistent: () => held,
		onopen: () => onopen?.(),
		onafteropen: () => onafteropen?.(),
		onafterclose: () => onafterclose?.()
	});

	function close(): void {
		if (!open) return;
		open = false;
		onclose?.();
	}
</script>

{#if modal.mounted}
	<dialog
		bind:this={modal.node}
		{...modal.props}
		class={[
			'ren-dialog',
			fullScreen ? 'ren-dialog--full-screen' : `ren-dialog--${size}`,
			className
		]}
		closedby={held ? 'none' : undefined}
		aria-busy={busy || undefined}
		aria-labelledby={title && !header ? titleId : undefined}
		aria-label={header || !title ? title || i18n.t.dialog : undefined}
	>
		{#if header || title}
			<header class="ren-dialog__header">
				{#if header}
					{@render header()}
				{:else}
					<h2 id={titleId} class="ren-dialog__title">{title}</h2>
				{/if}
			</header>
		{/if}

		<div class="ren-dialog__content ren-flow ren-scrollbar">
			{@render children?.()}
		</div>

		{#if footer}
			<footer class="ren-dialog__footer">{@render footer()}</footer>
		{/if}

		<!-- Last, so the focus starts on the first field, or on the first choice. -->
		{#if !busy}
			<CloseButton
				class="ren-dialog__close"
				label={i18n.t.dialogClose}
				onclick={close}
			/>
		{/if}
	</dialog>
{/if}

<style>
	.ren-dialog {
		--ren-surface-bg: var(--ren-color-surface-raised);
		--ren-surface-radius-local: var(--ren-radius-2xl);
		--ren-surface-shadow: var(--ren-shadow-xl);
		--ren-dialog-edge: var(--ren-space-lg);
		--ren-dialog-pad: calc(var(--ren-space-lg) + var(--ren-space-2xs));
		--ren-dialog-width: var(--ren-max-width-lg);
		--ren-dialog-translate: 0 0;
		--ren-dialog-scale: 0.97;

		inline-size: calc(100% - 2 * var(--ren-dialog-edge));
		max-inline-size: var(--ren-dialog-width);
		max-block-size: calc(100dvh - 2 * var(--ren-dialog-edge));
		margin: auto;
		flex-direction: column;
		overflow: hidden;
		color: var(--ren-color-text);
		outline: none;
		transition:
			opacity var(--ren-duration-base) var(--ren-easing-default),
			translate var(--ren-duration-base) var(--ren-easing-default),
			scale var(--ren-duration-base) var(--ren-easing-default),
			display var(--ren-duration-base) allow-discrete,
			overlay var(--ren-duration-base) allow-discrete;
	}

	.ren-dialog[open] {
		display: flex;
	}

	.ren-dialog--sm {
		--ren-dialog-width: var(--ren-max-width-sm);
	}

	.ren-dialog--lg {
		--ren-dialog-width: var(--ren-max-width-2xl);
	}

	.ren-dialog--xl {
		--ren-dialog-width: var(--ren-max-width-4xl);
	}

	.ren-dialog:not([open]) {
		opacity: 0;
		translate: var(--ren-dialog-translate);
		scale: var(--ren-dialog-scale);
	}

	@starting-style {
		.ren-dialog[open] {
			opacity: 0;
			translate: var(--ren-dialog-translate);
			scale: var(--ren-dialog-scale);
		}
	}

	.ren-dialog__header {
		flex-shrink: 0;
		padding: var(--ren-dialog-pad);
		padding-block-end: var(--ren-space-md);
		padding-inline-end: calc(var(--ren-dialog-pad) + var(--ren-space-2xl));
	}

	.ren-dialog__title {
		font-size: var(--ren-font-size-xl);
		font-weight: var(--ren-font-weight-semibold);
		/* Long unbroken names (files, emails) wrap instead of overflowing. */
		overflow-wrap: anywhere;
	}

	/* Half the difference between the title line and the button centers it on it. */
	.ren-dialog :global(.ren-dialog__close) {
		position: absolute;
		inset-block-start: calc(var(--ren-dialog-pad) - var(--ren-space-2xs));
		inset-inline-end: calc(var(--ren-dialog-pad) - var(--ren-space-2xs));
	}

	/* A hairline shows on the edge that still hides content: the line stays put
	   while its cover scrolls away with the text. */
	.ren-dialog__content {
		--ren-dialog-cover: linear-gradient(
			var(--ren-surface-bg),
			var(--ren-surface-bg)
		);
		--ren-dialog-line: linear-gradient(
			var(--ren-color-border),
			var(--ren-color-border)
		);
		flex: 1;
		min-block-size: 0;
		padding: var(--ren-space-2xs) var(--ren-dialog-pad) var(--ren-dialog-pad);
		overflow: hidden auto;
		overscroll-behavior: contain;
		background:
			var(--ren-dialog-cover) top / 100% 1px local no-repeat,
			var(--ren-dialog-cover) bottom / 100% 1px local no-repeat,
			var(--ren-dialog-line) top / 100% 1px no-repeat,
			var(--ren-dialog-line) bottom / 100% 1px no-repeat;
	}

	.ren-dialog__content:first-child {
		padding-block-start: var(--ren-dialog-pad);
	}

	.ren-dialog__footer {
		display: flex;
		flex-wrap: wrap;
		flex-shrink: 0;
		align-items: center;
		justify-content: flex-end;
		gap: var(--ren-space-sm);
		padding: var(--ren-space-md) var(--ren-dialog-pad) var(--ren-dialog-pad);
	}

	/* A sheet where a thumb reaches; its actions share the width. */
	@media (pointer: coarse) and (max-width: 40rem) {
		.ren-dialog {
			--ren-dialog-edge: var(--ren-space-xs);
			--ren-dialog-pad: calc(var(--ren-space-md) + var(--ren-space-2xs));
			--ren-dialog-translate: 0 var(--ren-space-xl);
			--ren-dialog-scale: 1;
			max-inline-size: none;
			margin-block-end: max(
				var(--ren-dialog-edge),
				var(--ren-safe-area-bottom)
			);
		}

		.ren-dialog__footer > :global(*) {
			flex: 1 1 auto;
		}
	}

	.ren-dialog--full-screen {
		--ren-surface-radius-local: 0;
		--ren-surface-border: 0;
		inline-size: 100%;
		max-inline-size: none;
		block-size: 100dvh;
		max-block-size: none;
		margin: 0;
		padding: var(--ren-safe-area-top) var(--ren-safe-area-right)
			var(--ren-safe-area-bottom) var(--ren-safe-area-left);
	}
</style>
