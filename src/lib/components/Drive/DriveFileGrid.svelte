<script lang="ts">
	import DriveFileCard from './DriveFileCard.svelte';
	import type { DriveFileViewProps } from './types';
	import type { DriveServeUrlResolver } from '../../utils/drive';

	interface Props extends DriveFileViewProps {
		serveUrl?: DriveServeUrlResolver;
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
		serveUrl
	}: Props = $props();

	const selectedFileSet = $derived(new Set(selectedFiles));
</script>

<div class="ren-drive-file-grid">
	{#each files as file (file.code)}
		<DriveFileCard
			{file}
			selected={selectedFileSet.has(file.code)}
			{isTrash}
			onclick={onfileclick}
			ondblclick={onfiledblclick}
			oncontextmenu={onfilecontextmenu}
			ondragstart={onfiledragstart}
			ondragend={onfiledragend}
			ondrop={onfiledrop}
			{serveUrl}
		/>
	{/each}
</div>

<style>
	/* The cells carry their own padding, so the grid needs little gap. */
	.ren-drive-file-grid {
		display: grid;
		grid-template-columns: repeat(
			auto-fill,
			minmax(min(100%, var(--ren-min-width-sm)), 1fr)
		);
		align-items: start;
		gap: var(--ren-space-2xs);
		min-inline-size: 0;
	}
</style>
