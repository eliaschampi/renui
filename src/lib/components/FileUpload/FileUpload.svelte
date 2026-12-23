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

	/** The type a small tile has room for: `pdf`, `docx`. */
	const typeOf = (name: string) => /\.(\w{1,4})$/.exec(name)?.[1];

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
</script>

<script lang="ts">
	import '../../styles/identity.css';
	import { useRenLocale } from '../../i18n';
	import { formatFileSize } from '../../utils/file';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import Glyph, { ARROW_DOWN, CHECK, PLUS } from '../Icon/Glyph.svelte';
	import Progress from '../Progress/Progress.svelte';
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
				{@const file = item.file}
				{@const uploading = item.status === 'uploading'}
				{@const failed = item.status === 'error'}
				<li class={['ren-file-upload__file ren-identity', TONE[item.status]]}>
					<span class="ren-file-upload__tile" aria-hidden="true">
						{typeOf(file.name)}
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

<style>
	/* One well invites, takes the drop anywhere and holds what was chosen. */
	.ren-file-upload {
		position: relative;
		display: grid;
		gap: var(--ren-space-sm);
		inline-size: 100%;
		padding: var(--ren-space-sm);
		background: var(--ren-color-surface-inset);
		border: var(--ren-border-width-thin) solid var(--ren-color-edge);
		border-radius: var(--ren-radius-panel);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-snug);
		transition: var(--ren-transition-control);
	}

	.ren-file-upload:hover {
		background: var(--ren-color-background-secondary);
	}

	.ren-file-upload:has(.ren-file-upload__input:focus-visible) {
		outline: var(--ren-focus-outline);
		outline-offset: var(--ren-focus-outline-offset);
	}

	.ren-file-upload.ren-file-upload--dragging {
		background: var(--ren-tone-soft);
		color: var(--ren-tone-ink);
	}

	/* The well stays where it is; what it holds fades. */
	.ren-file-upload--disabled {
		pointer-events: none;

		.ren-file-upload__list,
		.ren-file-upload__invite {
			opacity: var(--ren-opacity-disabled);
		}
	}

	.ren-file-upload__list {
		display: grid;
		gap: var(--ren-space-sm);
		list-style: none;
	}

	.ren-file-upload__file {
		--ren-identity-detail: var(--ren-font-size-xs);
		align-items: center;
	}

	/* A picture, a type or the way in: a key inside the well. */
	.ren-file-upload__tile {
		position: relative;
		display: grid;
		flex: none;
		place-items: center;
		inline-size: var(--ren-space-3xl);
		aspect-ratio: 1;
		overflow: hidden;
		background: var(--ren-color-lit);
		border-radius: var(--ren-radius-tile);
		box-shadow: var(--ren-shadow-sm);
		color: var(--ren-tone-ink);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-semibold);
		text-transform: uppercase;

		img {
			position: absolute;
			inset: 0;
			inline-size: 100%;
			block-size: 100%;
			object-fit: cover;
		}
	}

	.ren-file-upload__file .ren-identity__name {
		font-weight: var(--ren-font-weight-medium);
	}

	.ren-file-upload__file .ren-identity__detail {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		column-gap: var(--ren-space-sm);
		font-variant-numeric: tabular-nums;
	}

	.ren-file-upload__file.ren-tone--danger .ren-identity__detail {
		color: var(--ren-control-accent);
	}

	/* Above the input. A mark stands where the button of another row does. */
	.ren-file-upload__file .ren-identity__end {
		position: relative;
		z-index: 1;
		justify-content: center;
		min-inline-size: var(--ren-control-height-sm);

		.ren-spinner,
		> :global(.ren-icon) {
			color: var(--ren-control-accent);
		}
	}

	.ren-file-upload__invite {
		display: grid;
		place-content: center;
		justify-items: center;
		gap: var(--ren-space-2xs);
		min-block-size: calc(var(--ren-space-4xl) * 2.5);
		text-align: center;
	}

	.ren-file-upload__title {
		margin-block-start: var(--ren-space-xs);
		color: var(--ren-color-text);
		font-size: var(--ren-font-size-base);
		font-weight: var(--ren-font-weight-semibold);
	}

	/* The last row: its tile and its words line up with those of the files. */
	.ren-file-upload__invite--more {
		grid-auto-flow: column;
		justify-content: start;
		align-items: center;
		gap: var(--ren-space-sm);
		min-block-size: 0;
		font-weight: var(--ren-font-weight-medium);
		text-align: start;
	}

	/* Nothing to say, only the input to hold: it takes no row. */
	.ren-file-upload__invite--swap {
		display: contents;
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
</style>
