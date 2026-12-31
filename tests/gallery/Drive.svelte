<script lang="ts">
	import { DriveFileCard, DriveFileGrid, DriveFileList } from '../../src/lib';

	const files = ['report.pdf', 'cover.png'].map((name, i) => ({
		code: `${i}`,
		scope: 'shared' as const,
		name,
		type: (i ? 'img' : 'doc') as 'img' | 'doc',
		size: 2048 * (i + 1),
		mime_type: null,
		parent_code: null,
		user_code: 'u',
		deleted_at: null,
		created_at: '2026-11-19T10:00:00Z',
		updated_at: '2026-11-19T10:00:00Z'
	}));
</script>

<DriveFileCard file={files[0]} />
<DriveFileGrid {files} selectedFiles={['0']} />
<DriveFileList {files} selectedFiles={['1']} />
