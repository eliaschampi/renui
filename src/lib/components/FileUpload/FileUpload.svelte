<script module lang="ts">
	import * as en from '../../i18n/en';
	import type { FileUploadStatus } from './types';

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

	/** Draws a picture for as long as its row is there; one the browser cannot
	 * read leaves the type to say what it is. */
	const thumbnail = (file: File) => (image: HTMLImageElement) => {
		image.addEventListener('error', () => (image.hidden = true));
		image.src = URL.createObjectURL(file);
		return () => URL.revokeObjectURL(image.src);
	};

	/** What went well or wrong colors its row. */
	const TONE: Partial<Record<FileUploadStatus, string>> = {
		success: 'ren-tone ren-tone--success',
		error: 'ren-tone ren-tone--danger'
	};

	let sequence = 0;

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import '../../styles/identity.css';
	import { useRenLocale } from '../../i18n';
	import { fileExtension, formatFileSize } from '../../utils/file';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import Glyph, { ARROW_DOWN, CHECK, PLUS } from '../Icon/Glyph.svelte';
	import Progress from '../Progress/Progress.svelte';
	import type { FileUploadFile, FileUploadProps } from './types';
	import './FileUpload.css';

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
				{const file = $derived(item.file)}
				{const uploading = $derived(item.status === 'uploading')}
				{const failed = $derived(item.status === 'error')}
				<li class={['ren-file-upload__file ren-identity', TONE[item.status]]}>
					<span class="ren-file-upload__tile" aria-hidden="true">
						{fileExtension(file.name)}
						{#if file.type.startsWith('image/')}
							<img alt="" decoding="async" {@attach thumbnail(file)} />
						{/if}
					</span>
					<div class="ren-identity__text">
						<span class="ren-identity__name">{file.name}</span>
						<div class="ren-identity__detail">
							{failed ? item.error : formatFileSize(file.size)}
							<!-- Without a number the spinner alone says that it goes on. -->
							{#if uploading && item.progress > 0}
								<Progress
									size="xs"
									value={item.progress}
									aria-label={file.name}
								/>
							{/if}
						</div>
					</div>
					<span class="ren-identity__end">
						{#if uploading}
							<span class="ren-spinner" aria-hidden="true"></span>
						{:else if item.status === 'success'}
							<Glyph d={CHECK} />
						{:else if !disabled}
							<CloseButton
								label={i18n.t.fileUploadRemove(file.name)}
								onclick={() => remove(item.id)}
							/>
						{/if}
					</span>
				</li>
			{/each}
		</ul>
	{/if}

	<label
		class={[
			'ren-file-upload__invite',
			files.length &&
				(multiple
					? 'ren-file-upload__invite--more'
					: 'ren-file-upload__invite--swap')
		]}
	>
		{#if multiple || !files.length}
			<span class="ren-file-upload__tile">
				<Glyph d={dragging ? ARROW_DOWN : PLUS} />
			</span>
		{/if}
		{#if !files.length}
			<span class="ren-file-upload__title">{title}</span>
			{hintText ?? i18n.t.fileUploadHint}
		{:else if multiple}
			{addMoreText ?? i18n.t.fileUploadAddMore}
		{:else}
			<span class="ren-sr-only">{title}</span>
		{/if}
		<!-- It lies over the whole well, transparent: the browser opens the picker,
		     takes the drop and moves the focus. A file on its way is not swapped.
		     Its own tooltip would say that nothing is chosen. -->
		<input
			type="file"
			class="ren-file-upload__input"
			title=""
			{accept}
			{multiple}
			disabled={disabled || (!multiple && files[0]?.status === 'uploading')}
			onchange={add}
			ondragenter={() => (dragging = true)}
			ondragleave={() => (dragging = false)}
			ondrop={() => (dragging = false)}
		/>
	</label>
</div>
