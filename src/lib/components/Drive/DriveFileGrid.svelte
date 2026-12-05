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
	.ren-drive-file-grid {
		--ren-drive-column-min: var(--ren-drive-file-grid-min-desktop);
		display: grid;
		gap: var(--ren-space-md);
		min-width: 0;
		grid-template-columns: repeat(
			auto-fill,
			minmax(min(100%, var(--ren-drive-column-min)), 1fr)
		);
	}

	@media (max-width: 64rem) {
		.ren-drive-file-grid {
			--ren-drive-column-min: var(--ren-drive-file-grid-min-tablet);
		}
	}

	@media (max-width: 48rem) {
		.ren-drive-file-grid {
			--ren-drive-column-min: var(--ren-drive-file-grid-min-mobile);
		}
	}

	@media (max-width: 30rem) {
		.ren-drive-file-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
