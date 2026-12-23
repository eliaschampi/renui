<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		fileUploadTitle: en.fileUploadTitle,
		fileUploadHint: en.fileUploadHint,
		fileUploadAddMore: en.fileUploadAddMore,
		fileUploadList: en.fileUploadList,
		fileUploadRemove: en.fileUploadRemove,
		fileUploadMaxSize: en.fileUploadMaxSize,
		fileUploadType: en.fileUploadType
	};

	/** Native `accept` semantics (`.ext`, `type/*`, `type/sub`) for dropped files. */
	function accepts(file: File, accept: string | undefined): boolean {
		if (!accept) return true;
		const name = file.name.toLowerCase();
		const type = file.type.toLowerCase();
		return accept.split(',').some((token) => {
			const rule = token.trim().toLowerCase();
			if (!rule || rule === '*' || rule === '*/*') return true;
			if (rule.startsWith('.')) return name.endsWith(rule);
			if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
			return type === rule;
		});
	}

	let sequence = 0;
</script>

<script lang="ts">
	import '../../styles/identity.css';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CloudUpload from '@lucide/svelte/icons/cloud-upload';
	import FileIcon from '@lucide/svelte/icons/file';
	import { useRenLocale } from '../../i18n';
	import { formatFileSize } from '../../utils/file';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import Glyph, { PLUS } from '../Icon/Glyph.svelte';
	import Icon from '../Icon/Icon.svelte';
	import IconTile from '../IconTile/IconTile.svelte';
	import type { FileUploadFile, FileUploadProps } from './types';

	let {
		files = $bindable([]),
		placeholderText,
		hintText,
		accept,
		multiple = false,
		maxSize = 0,
		disabled = false,
		addMoreText,
		class: className,
		validateFile,
		oninvalid,
		maxSizeErrorMessage,
		onchange,
		onremove
	}: FileUploadProps = $props();

	let dragging = $state(false);

	const i18n = useRenLocale(COPY);
	const title = $derived(placeholderText ?? i18n.t.fileUploadTitle);

	function validate(file: File): string | null {
		if (!accepts(file, accept)) return i18n.t.fileUploadType(file.name);
		if (maxSize > 0 && file.size > maxSize) {
			return (
				maxSizeErrorMessage?.(file, maxSize) ??
				i18n.t.fileUploadMaxSize(formatFileSize(maxSize))
			);
		}
		return validateFile?.(file) ?? null;
	}

	/** Picked or dropped: the browser reports both as a change of the input. */
	function add(event: Event): void {
		const input = event.currentTarget as HTMLInputElement;
		const incoming = Array.from(input.files ?? []);
		// Cleared, so choosing the same file again is a change too.
		input.value = '';
		const next: FileUploadFile[] = [];
		for (const file of multiple ? incoming : incoming.slice(0, 1)) {
			const error = validate(file);
			if (error && oninvalid) {
				oninvalid(error, file);
				continue;
			}
			next.push({
				id: `ren-file-${++sequence}`,
				file,
				status: error ? 'error' : 'selected',
				progress: 0,
				error: error ?? undefined
			});
		}
		if (!next.length) return;
		files = multiple ? [...files, ...next] : next;
		onchange?.(files);
	}

	function remove(id: string): void {
		files = files.filter((file) => file.id !== id);
		onremove?.(id);
		onchange?.(files);
	}
</script>

<!-- The native input lies over what it stands for, transparent: the browser
     opens the picker, takes the drop and moves the focus. -->
{#snippet input(name?: string)}
	<input
		type="file"
		class="ren-file-upload__input"
		aria-label={name}
		{accept}
		{multiple}
		{disabled}
		onchange={add}
		ondragenter={() => (dragging = true)}
		ondragleave={() => (dragging = false)}
		ondrop={() => (dragging = false)}
	/>
{/snippet}

<div
	class={[
		'ren-file-upload ren-tone',
		dragging && 'ren-file-upload--dragging',
		disabled && 'ren-file-upload--disabled',
		className
	]}
>
	{#if files.length}
		<ul class="ren-file-upload__list" aria-label={i18n.t.fileUploadList}>
			{#each files as item (item.id)}
				{@const uploading = item.status === 'uploading'}
				{@const failed = item.status === 'error'}
				<li
					class={[
						'ren-file-upload__file ren-identity',
						failed && 'ren-tone ren-tone--danger'
					]}
				>
					<IconTile
						icon={FileIcon}
						size="sm"
						color={failed ? 'danger' : 'primary'}
					/>
					<span class="ren-identity__text">
						<span class="ren-identity__name">{item.file.name}</span>
						<span
							class={[
								'ren-identity__detail',
								failed && 'ren-file-upload__error'
							]}
						>
							{failed ? item.error : formatFileSize(item.file.size)}
						</span>
					</span>
					<span class="ren-identity__end">
						{#if uploading}
							<span class="ren-spinner" aria-hidden="true"></span>
						{:else if item.status === 'success'}
							<Icon icon={CircleCheck} color="success" />
						{:else if !disabled}
							<CloseButton
								label={i18n.t.fileUploadRemove(item.file.name)}
								onclick={() => remove(item.id)}
							/>
						{/if}
					</span>
					<!-- Without a number the spinner alone says that it goes on. -->
					{#if uploading && item.progress > 0}
						{@const progress = Math.min(100, item.progress)}
						<span
							class="ren-file-upload__progress"
							style:--ren-file-progress={progress / 100}
							role="progressbar"
							aria-label={item.file.name}
							aria-valuenow={progress}
							aria-valuemin={0}
							aria-valuemax={100}
						></span>
					{/if}
					<!-- One file only: pressing it, or dropping another on it, swaps it. -->
					{#if !multiple && !uploading}{@render input(title)}{/if}
				</li>
			{/each}
		</ul>
	{/if}

	{#if !files.length}
		<label class="ren-file-upload__zone">
			<IconTile icon={CloudUpload} />
			<span class="ren-file-upload__title">{title}</span>
			<span class="ren-file-upload__hint">
				{hintText ?? i18n.t.fileUploadHint}
			</span>
			{@render input()}
		</label>
	{:else if multiple}
		<label class="ren-file-upload__zone ren-file-upload__zone--more">
			<Glyph d={PLUS} />
			{addMoreText ?? i18n.t.fileUploadAddMore}
			{@render input()}
		</label>
	{/if}
</div>

<style>
	.ren-file-upload {
		display: grid;
		gap: var(--ren-space-xs);
		inline-size: 100%;
	}

	.ren-file-upload--disabled {
		opacity: var(--ren-opacity-disabled);
		pointer-events: none;
	}

	/* A dashed outline is where something can be dropped. */
	.ren-file-upload__zone {
		position: relative;
		display: grid;
		justify-items: center;
		align-content: center;
		gap: var(--ren-space-2xs);
		min-block-size: calc(var(--ren-space-4xl) * 2.5);
		padding: var(--ren-space-md);
		border: var(--ren-border-width-thin) dashed var(--ren-color-border-strong);
		border-radius: var(--ren-radius-panel);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-snug);
		text-align: center;
		transition: var(--ren-transition-interactive);
	}

	.ren-file-upload__zone--more {
		--ren-icon-size: var(--ren-icon-sm);
		grid-auto-flow: column;
		place-content: center;
		align-items: center;
		gap: var(--ren-space-xs);
		min-block-size: var(--ren-control-height-lg);
		padding: var(--ren-space-xs);
		font-weight: var(--ren-font-weight-medium);
	}

	.ren-file-upload__zone:hover {
		--ren-surface-hover: 1;
		border-color: var(--ren-control-accent);
		color: var(--ren-color-text);
	}

	.ren-file-upload__zone:has(:focus-visible) {
		outline: var(--ren-border-width-thick) solid var(--ren-control-accent);
		outline-offset: var(--ren-focus-outline-offset);
	}

	.ren-file-upload--dragging .ren-file-upload__zone,
	.ren-file-upload--dragging .ren-file-upload__file {
		--ren-surface-hover: 1;
		border-color: var(--ren-control-accent);
		background: var(--ren-tone-soft);
		color: var(--ren-tone-ink);
	}

	.ren-file-upload__title {
		margin-block-start: var(--ren-space-xs);
		color: var(--ren-color-text);
		font-size: var(--ren-font-size-base);
		font-weight: var(--ren-font-weight-semibold);
	}

	.ren-file-upload__input {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		opacity: 0;
		cursor: pointer;
	}

	/* The whole input opens the picker, not only its own button. */
	.ren-file-upload__input::file-selector-button {
		inline-size: 100%;
		block-size: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		cursor: pointer;
	}

	.ren-file-upload__list {
		display: grid;
		gap: var(--ren-space-xs);
		list-style: none;
	}

	.ren-file-upload__file {
		position: relative;
		align-items: center;
		padding: var(--ren-space-xs);
		overflow: hidden;
		border: var(--ren-border-width-thin) solid var(--ren-color-border);
		border-radius: var(--ren-radius-panel);
		transition: var(--ren-transition-interactive);
	}

	.ren-file-upload__file:has(> :focus-visible) {
		outline: var(--ren-border-width-thick) solid var(--ren-control-accent);
		outline-offset: var(--ren-focus-outline-offset);
	}

	.ren-file-upload__file .ren-identity__name {
		font-size: var(--ren-font-size-sm);
		font-weight: var(--ren-font-weight-medium);
		overflow-wrap: anywhere;
	}

	.ren-file-upload__file .ren-identity__detail {
		font-size: var(--ren-font-size-xs);
		font-variant-numeric: tabular-nums;
	}

	.ren-file-upload__file .ren-file-upload__error {
		color: var(--ren-tone-ink);
	}

	/* Above the input that covers the row. */
	.ren-file-upload__file .ren-identity__end {
		position: relative;
		z-index: 1;
		color: var(--ren-control-accent);
	}

	.ren-file-upload__progress {
		position: absolute;
		inset: auto 0 0;
		block-size: var(--ren-border-width-thick);
		background: var(--ren-control-solid);
		transform: scaleX(var(--ren-file-progress, 0));
		transform-origin: left;
		transition: transform var(--ren-duration-slow) var(--ren-easing-default);
	}
</style>
