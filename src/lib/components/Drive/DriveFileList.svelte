<script module lang="ts">
	import { renDriveEn } from '../../i18n/drive';

	const COPY = renDriveEn;
</script>

<script lang="ts">
	import Chip from '../Chip/Chip.svelte';
	import IconTile from '../IconTile/IconTile.svelte';
	import { useRenLocale } from '../../i18n';
	import Table from '../Table/Table.svelte';
	import {
		formatFileSize,
		formatDriveDate,
		getDriveTagByHash,
		getDriveTypeLabel,
		getFileColor,
		getFileIcon,
		type DriveDateFormatter
	} from '../../utils/drive';
	import type { DriveFileItem, DriveFileViewProps } from './types';

	interface Props extends DriveFileViewProps {
		formatDate?: DriveDateFormatter;
	}

	const {
		files,
		selectedFiles,
		isTrash = false,
		onfileclick,
		onfiledblclick,
		onfilecontextmenu,
		onfiledragstart,
		onfiledragend,
		onfiledrop,
		formatDate
	}: Props = $props();

	const i18n = useRenLocale(COPY);

	const selectedFileSet = $derived(new Set(selectedFiles));
	const selectedRows = $derived(
		files.filter((file) => selectedFileSet.has(file.code))
	);

	function getRowKey(file: DriveFileItem): string {
		return file.code;
	}

	function handleDragStart(event: DragEvent, file: DriveFileItem) {
		if (isTrash) return;
		if (event.dataTransfer) {
			event.dataTransfer.effectAllowed = 'move';
			event.dataTransfer.setData('application/json', JSON.stringify(file));
		}
		onfiledragstart?.(event, file);
	}

	function handleDragOver(event: DragEvent, file: DriveFileItem) {
		event.preventDefault();
		if (file.type === 'dir' && !isTrash && event.dataTransfer) {
			event.dataTransfer.dropEffect = 'move';
		}
	}

	function handleDrop(event: DragEvent, file: DriveFileItem) {
		event.preventDefault();
		if (file.type !== 'dir' || isTrash) {
			return;
		}
		onfiledrop?.(event, file);
	}
</script>

<Table
	data={files}
	rowKey={getRowKey}
	selected={selectedRows}
	hover
	onrowclick={onfileclick}
	onrowdblclick={onfiledblclick}
	onrowcontextmenu={onfilecontextmenu}
>
	{#snippet thead()}
		<th>{i18n.t.driveColumnName}</th>
		<th class="ren-drive-file-list__meta">{i18n.t.driveColumnType}</th>
		<th class="ren-drive-file-list__meta">{i18n.t.driveColumnSize}</th>
		<th class="ren-drive-file-list__meta">{i18n.t.driveColumnModified}</th>
	{/snippet}

	{#snippet row({ row })}
		{@const file = row}
		{@const tagOption = getDriveTagByHash(file.tag, i18n.t)}
		{@const type = getDriveTypeLabel(file.type, i18n.t)}
		{@const size = file.type === 'dir' ? '' : formatFileSize(file.size)}
		{@const modified = formatDate
			? formatDate(file.updated_at)
			: formatDriveDate(file.updated_at, i18n)}
		<!-- The row belongs to Table: each of its cells carries the file. -->
		{@const carries = {
			draggable: !isTrash,
			ondragstart: (event: DragEvent) => handleDragStart(event, file),
			ondragend: () => onfiledragend?.(),
			ondragover: (event: DragEvent) => handleDragOver(event, file),
			ondrop: (event: DragEvent) => handleDrop(event, file)
		}}
		<td {...carries}>
			<div class="ren-drive-file-list__name-content">
				<IconTile
					icon={getFileIcon(file.type)}
					size="sm"
					color={getFileColor(file.type)}
				/>
				<div class="ren-drive-file-list__name">
					<span class="ren-drive-file-list__name-text" title={file.name}
						>{file.name}</span
					>
					<small>{[type, size, modified].filter(Boolean).join(' · ')}</small>
				</div>
				{#if tagOption}
					<Chip size="sm" color={tagOption.color}>{tagOption.name}</Chip>
				{/if}
			</div>
		</td>
		<td class="ren-drive-file-list__meta" {...carries}>{type}</td>
		<td class="ren-drive-file-list__meta" {...carries}>{size || '—'}</td>
		<td class="ren-drive-file-list__meta" {...carries}>{modified}</td>
	{/snippet}
</Table>

<style>
	.ren-drive-file-list__name-content {
		display: flex;
		align-items: center;
		gap: var(--ren-space-sm);
		min-inline-size: 0;
	}

	.ren-drive-file-list__name {
		flex: 1;
		min-inline-size: 0;
	}

	.ren-drive-file-list__name-text {
		display: -webkit-box;
		overflow: hidden;
		font-weight: var(--ren-font-weight-medium);
		overflow-wrap: anywhere;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}

	.ren-drive-file-list__meta {
		color: var(--ren-color-text-muted);
		white-space: nowrap;
	}

	/* What the columns say goes under the name where they have no room. */
	@media (width <= 48rem) {
		.ren-drive-file-list__meta {
			display: none;
		}
	}

	@media (width > 48rem) {
		.ren-drive-file-list__name small {
			display: none;
		}
	}
</style>
