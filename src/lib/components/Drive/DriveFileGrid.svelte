<script module lang="ts">
	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import DriveFileCard from './DriveFileCard.svelte';
	import type { DriveFileViewProps } from './types';
	import type { DriveServeUrlResolver } from '../../utils/drive';
	import './DriveFileGrid.css';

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
