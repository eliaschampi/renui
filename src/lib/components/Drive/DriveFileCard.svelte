<script module lang="ts">
	import { renDriveEn } from '../../i18n/drive';

	const COPY = renDriveEn;

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import Chip from '../Chip/Chip.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { useRenLocale } from '../../i18n';
	import Image from '../Image/Image.svelte';
	import {
		formatFileSize,
		getDriveServeUrl,
		getDriveTagByHash,
		getDriveTypeLabel,
		getFileColor,
		getFileIcon,
		type DriveServeUrlResolver
	} from '../../utils/drive';
	import { fileExtension } from '../../utils/file';
	import type { DriveFileItem } from './types';
	import './DriveFileCard.css';

	interface Props {
		file: DriveFileItem;
		selected?: boolean;
		isTrash?: boolean;
		onclick?: (file: DriveFileItem) => void;
		ondblclick?: (file: DriveFileItem) => void;
		oncontextmenu?: (event: MouseEvent, file: DriveFileItem) => void;
		ondragstart?: (event: DragEvent, file: DriveFileItem) => void;
		ondragend?: () => void;
		ondrop?: (event: DragEvent, file: DriveFileItem) => void;
		serveUrl?: DriveServeUrlResolver;
	}

	const {
		file,
		selected = false,
		isTrash = false,
		onclick,
		ondblclick,
		oncontextmenu,
		ondragstart,
		ondragend,
		ondrop,
		serveUrl = getDriveServeUrl
	}: Props = $props();

	const i18n = useRenLocale(COPY);
	let isDragging = $state(false);
	// Nested preview elements generate their own dragenter/dragleave pairs.
	let dragDepth = $state(0);
	const acceptsDrop = $derived(file.type === 'dir' && !isTrash && !isDragging);
	let longPressTimer: ReturnType<typeof setTimeout> | undefined;
	let longPressTriggered = false;
	const tagOption = $derived(getDriveTagByHash(file.tag, i18n.t));
	const previewUrl = $derived(
		file.type === 'img' ? serveUrl(file.code, { variant: 'thumb' }) : ''
	);
	const typeLabel = $derived(getDriveTypeLabel(file.type, i18n.t));
	// A picture brings its own colors: what is behind it stays gray.
	const tone = $derived(
		file.type === 'img' ? 'secondary' : getFileColor(file.type)
	);

	const cardClasses = $derived([
		'ren-drive-file-card ren-tone',
		selected && 'ren-drive-file-card--selected',
		isDragging && 'ren-drive-file-card--dragging',
		dragDepth > 0 && acceptsDrop && 'ren-drive-file-card--drop-target'
	]);

	function handleClick() {
		if (longPressTriggered) {
			longPressTriggered = false;
			return;
		}
		onclick?.(file);
	}

	function handleContextMenu(event: MouseEvent) {
		if (!oncontextmenu) return;
		event.preventDefault();
		event.stopPropagation();
		oncontextmenu(event, file);
	}

	function handleDragStart(event: DragEvent) {
		if (isTrash) return;
		isDragging = true;
		if (event.dataTransfer) {
			event.dataTransfer.effectAllowed = 'move';
			event.dataTransfer.setData('application/json', JSON.stringify(file));
		}
		ondragstart?.(event, file);
	}

	function handleDragEnd() {
		isDragging = false;
		dragDepth = 0;
		ondragend?.();
	}

	function handleDragOver(event: DragEvent) {
		event.preventDefault();
		event.stopPropagation();

		if (event.dataTransfer)
			event.dataTransfer.dropEffect = acceptsDrop ? 'move' : 'none';
	}

	function handleDrop(event: DragEvent) {
		event.preventDefault();
		event.stopPropagation();

		dragDepth = 0;
		if (acceptsDrop) ondrop?.(event, file);
	}

	function handleTouchStart(event: TouchEvent) {
		clearLongPress();
		if (isTrash || !oncontextmenu || event.touches.length !== 1) return;

		longPressTriggered = false;
		longPressTimer = setTimeout(() => {
			longPressTriggered = true;
			const touch = event.touches[0];
			if (!touch) return;

			const syntheticEvent = new MouseEvent('contextmenu', {
				bubbles: true,
				cancelable: true,
				clientX: touch.clientX,
				clientY: touch.clientY
			});

			oncontextmenu?.(syntheticEvent, file);
		}, 600);
	}

	function clearLongPress() {
		clearTimeout(longPressTimer);
	}

	$effect(() => clearLongPress);

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' && ondblclick) {
			event.preventDefault();
			ondblclick(file);
		}
	}
</script>

<button
	type="button"
	class={cardClasses}
	aria-pressed={selected}
	draggable={!isTrash}
	onclick={handleClick}
	ondblclick={() => ondblclick?.(file)}
	oncontextmenu={handleContextMenu}
	ondragstart={handleDragStart}
	ondragend={handleDragEnd}
	ondragenter={() => {
		if (acceptsDrop) dragDepth++;
	}}
	ondragleave={() => {
		if (dragDepth > 0) dragDepth--;
	}}
	ondragover={handleDragOver}
	ondrop={handleDrop}
	ontouchstart={handleTouchStart}
	ontouchend={clearLongPress}
	ontouchmove={clearLongPress}
	ontouchcancel={clearLongPress}
	onkeydown={handleKeydown}
>
	<div
		class={`ren-drive-file-card__preview ren-tone ren-tone--${tone}`}
		aria-hidden="true"
	>
		{#if file.type === 'img'}
			<Image
				class="ren-drive-file-card__image"
				src={previewUrl}
				alt=""
				loading="lazy"
				fetchpriority="low"
				radius="none"
				errorLabel={file.name}
			/>
		{:else if file.type === 'dir'}
			<Icon icon={getFileIcon('dir')} />
		{:else}
			<span class="ren-drive-file-card__sheet">
				<Icon icon={getFileIcon(file.type)} />
				{fileExtension(file.name)}
			</span>
		{/if}
	</div>

	<div class="ren-drive-file-card__text">
		<div class="ren-drive-file-card__name" title={file.name}>
			{file.name}
		</div>
		<div class="ren-drive-file-card__meta">
			{typeLabel}{#if file.type !== 'dir'}&nbsp;· {formatFileSize(
					file.size
				)}{/if}
		</div>
	</div>
	{#if tagOption}
		<Chip size="sm" color={tagOption.color}>{tagOption.name}</Chip>
	{/if}
</button>
