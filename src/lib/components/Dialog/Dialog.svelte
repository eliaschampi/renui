<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { dialog: en.dialog, dialogClose: en.dialogClose };

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import '../../styles/fade.css';
	import { useRenLocale } from '../../i18n';
	import { createModal } from '../../utils/modal.svelte';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import type { DialogProps } from './types';
	import './Dialog.css';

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

		<div
			class="ren-dialog__content ren-fade ren-fade--block ren-flow ren-scrollbar"
		>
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
