<script module lang="ts">
	import * as en from '../../i18n/en';
	import { renDriveEn } from '../../i18n/drive';

	const COPY = { ...renDriveEn, close: en.close };

	// A frame that is moved loads again, and the dialog moves to the body while it
	// opens: the source is set a frame later, once the frame is in place.
	const navigate = (src: string) => (frame: HTMLIFrameElement) => {
		const id = requestAnimationFrame(() => (frame.src = src));
		return () => cancelAnimationFrame(id);
	};
</script>

<script
	lang="ts"
	generics="T extends DriveFilePreviewItem = DriveFilePreviewItem"
>
	import Download from '@lucide/svelte/icons/download';
	import FileIcon from '@lucide/svelte/icons/file';
	import Music from '@lucide/svelte/icons/music';
	import Button from '../Button/Button.svelte';
	import Dialog from '../Dialog/Dialog.svelte';
	import EmptyState from '../EmptyState/EmptyState.svelte';
	import Fact from '../Facts/Fact.svelte';
	import Facts from '../Facts/Facts.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { useRenLocale } from '../../i18n';
	import {
		formatDriveDateTime,
		formatFileSize,
		getDriveServeUrl,
		getDriveTypeLabel
	} from '../../utils/drive';
	import type { DriveFilePreviewItem, DriveFilePreviewProps } from './types';

	let {
		open = $bindable(false),
		file,
		ondownload,
		formatDate,
		serveUrl = getDriveServeUrl
	}: DriveFilePreviewProps<T> = $props();

	const i18n = useRenLocale(COPY);

	const previewUrl = $derived.by(() => {
		if (!file) {
			return '';
		}

		if (file.type === 'img') {
			return serveUrl(file.code, { variant: 'preview' });
		}

		return serveUrl(file.code);
	});
	// The served type decides how the browser renders (apps send the stored
	// MIME, often with nosniff); the name only guesses when none is stored.
	const isPdf = $derived(
		file?.mime_type
			? file.mime_type === 'application/pdf'
			: !!file?.name.toLowerCase().endsWith('.pdf')
	);
	// Without a built-in viewer (most phones) a PDF frame stays blank.
	const pdfViewer =
		typeof navigator === 'undefined' || navigator.pdfViewerEnabled;
	// Code of the file whose image, video or audio failed to load.
	let failedCode: string | null = $state(null);
	const fail = () => (failedCode = file?.code ?? null);
	const failed = $derived(
		!!file && (file.code === failedCode || (isPdf && !pdfViewer))
	);
	// What the body renders; '' shows a message instead.
	const kind = $derived(
		!file || failed
			? ''
			: ['img', 'vid', 'aud'].includes(file.type)
				? file.type
				: isPdf
					? 'pdf'
					: ''
	);
</script>

<Dialog
	bind:open
	title={file?.name || i18n.t.drivePreview}
	size={isPdf && pdfViewer ? 'xl' : 'lg'}
	onopen={() => (failedCode = null)}
>
	<div class={['ren-drive-preview', `ren-drive-preview--${kind || 'empty'}`]}>
		{#if kind === 'img'}
			<img
				src={previewUrl}
				alt={file?.name}
				class="ren-drive-preview__media"
				decoding="async"
				onerror={fail}
			/>
		{:else if kind === 'vid'}
			<!-- svelte-ignore a11y_media_has_caption -->
			<video
				src={previewUrl}
				controls
				class="ren-drive-preview__media"
				onerror={fail}
			></video>
		{:else if kind === 'aud'}
			<Icon icon={Music} size="2xl" color="muted" />
			<audio
				src={previewUrl}
				controls
				class="ren-drive-preview__audio"
				onerror={fail}
			></audio>
		{:else if kind === 'pdf'}
			<iframe
				{@attach navigate(previewUrl)}
				title={file?.name}
				class="ren-drive-preview__pdf"
			></iframe>
		{:else}
			<div role="status">
				<EmptyState
					icon={FileIcon}
					title={!file
						? i18n.t.driveNoSelection
						: failed
							? i18n.t.drivePreviewFailed
							: i18n.t.drivePreviewUnavailable}
				/>
			</div>
		{/if}
	</div>

	{#if file}
		<Facts class="ren-drive-preview__facts" min="8rem">
			<Fact
				label={i18n.t.driveColumnType}
				value={getDriveTypeLabel(file.type, i18n.t)}
			/>
			{#if file.type !== 'dir'}
				<Fact
					label={i18n.t.driveColumnSize}
					value={formatFileSize(file.size)}
				/>
			{/if}
			<Fact
				label={i18n.t.driveColumnModified}
				value={formatDate
					? formatDate(file.updated_at)
					: formatDriveDateTime(file.updated_at, i18n)}
			/>
		</Facts>
	{/if}

	{#snippet footer()}
		<Button variant="border" onclick={() => (open = false)}
			>{i18n.t.close}</Button
		>
		{#if file && isPdf}
			<!-- A blocked frame (deployment headers) cannot be detected; this is
			     the recovery. -->
			<Button variant="border" href={previewUrl} target="_blank" rel="noopener"
				>{i18n.t.driveOpenInNewTab}</Button
			>
		{/if}
		{#if file && ondownload}
			<Button variant="filled" icon={Download} onclick={() => ondownload(file)}
				>{i18n.t.driveDownload}</Button
			>
		{/if}
	{/snippet}
</Dialog>

<style>
	/* The file fills the well; everything else about it is below. */
	.ren-drive-preview {
		/* As tall as the dialog allows with its title, facts and actions in view. */
		--ren-drive-preview-height: max(var(--ren-max-width-xs), 100dvh - 18rem);
		display: grid;
		place-items: center;
		min-block-size: var(--ren-max-width-xs);
		overflow: hidden;
		background: var(--ren-color-surface-inset);
		border: var(--ren-border-width-thin) solid var(--ren-color-edge);
		border-radius: var(--ren-radius-panel);
	}

	.ren-drive-preview__media {
		display: block;
		max-inline-size: 100%;
		max-block-size: var(--ren-drive-preview-height);
		object-fit: contain;
	}

	.ren-drive-preview--aud {
		align-content: center;
		gap: var(--ren-space-lg);
		padding: var(--ren-space-lg);
	}

	.ren-drive-preview__audio {
		inline-size: min(var(--ren-max-width-md), 100%);
	}

	.ren-drive-preview__pdf {
		inline-size: 100%;
		block-size: var(--ren-drive-preview-height);
		border: 0;
	}

	.ren-drive-preview + :global(.ren-drive-preview__facts) {
		margin-block-start: var(--ren-space-md);
	}
</style>
