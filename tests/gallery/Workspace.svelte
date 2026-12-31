<script lang="ts">
	import { Toolbar, Workspace, WorkspacePanel } from '../../src/lib';
</script>

<Workspace>
	{#snippet header()}<Toolbar title="Poster" />{/snippet}
	<WorkspacePanel side="start" title="Layers">One</WorkspacePanel>
	<main>Stage</main>
	<WorkspacePanel side="bottom" title="Time">Two</WorkspacePanel>
	{#snippet status()}Ready{/snippet}
</Workspace>
