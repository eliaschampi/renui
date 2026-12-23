<script module lang="ts">
	import { renDriveEn } from '../../i18n/drive';
</script>

<script lang="ts">
	import HardDrive from '@lucide/svelte/icons/hard-drive';
	import List from '../List/List.svelte';
	import ListItem from '../List/ListItem.svelte';
	import Progress from '../Progress/Progress.svelte';
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';
	import { useRenLocale } from '../../i18n';
	import {
		formatFileSize,
		getDriveMenuOptions,
		getDriveScopeSegmentOptions,
		isValidDriveScope,
		type DriveMenuOption,
		type DriveScope
	} from '../../utils/drive';

	interface StorageInfo {
		used: number;
		total: number;
		percentage: number;
	}

	interface Props {
		currentScope?: DriveScope;
		selectedMenu: DriveMenuOption | null;
		storageInfo: StorageInfo;
		showScopeControl?: boolean;
		onscopechange?: (scope: DriveScope) => void;
		onmenuselect?: (menu: DriveMenuOption | null) => void;
	}

	const {
		currentScope,
		selectedMenu,
		storageInfo,
		showScopeControl = currentScope !== undefined,
		onscopechange,
		onmenuselect
	}: Props = $props();

	const i18n = useRenLocale(renDriveEn);
	const menuOptions = $derived(getDriveMenuOptions(i18n.t));
	const scopeOptions = $derived(getDriveScopeSegmentOptions(i18n.t));
	const storageColor = $derived(
		storageInfo.percentage >= 95
			? 'danger'
			: storageInfo.percentage >= 80
				? 'warning'
				: 'primary'
	);
</script>

{#snippet place(menu: DriveMenuOption)}
	<ListItem
		title={menu.name}
		description={menu.description}
		icon={menu.icon}
		selected={selectedMenu?.value === menu.value}
		onclick={() => onmenuselect?.(menu)}
	/>
{/snippet}

<div class="ren-drive-sidebar">
	{#if showScopeControl}
		<SegmentedControl
			value={currentScope ?? 'shared'}
			options={scopeOptions}
			fullWidth
			aria-label={i18n.t.driveScopeLabel}
			onchange={(value) => {
				if (typeof value === 'string' && isValidDriveScope(value)) {
					onscopechange?.(value);
				}
			}}
		/>
	{/if}

	<div role="group" aria-label={i18n.t.driveNavigation}>
		<List size="sm">
			<ListItem
				title={i18n.t.driveMyDrive}
				description={i18n.t.driveMyDriveHint}
				icon={HardDrive}
				selected={!selectedMenu}
				onclick={() => onmenuselect?.(null)}
			/>
			{#each menuOptions.main as menu (menu.value)}{@render place(menu)}{/each}
			{#each menuOptions.trash as menu (menu.value)}{@render place(menu)}{/each}
		</List>
	</div>

	<div>
		<Progress
			value={storageInfo.percentage}
			color={storageColor}
			aria-label={i18n.t.driveStorage}
		/>
		<p class="ren-drive-sidebar__storage">
			<span>
				{i18n.t.driveStorageUsage(
					formatFileSize(storageInfo.used),
					formatFileSize(storageInfo.total)
				)}
			</span>
			<span>{storageInfo.percentage}%</span>
		</p>
	</div>
</div>

<style>
	.ren-drive-sidebar {
		display: flex;
		flex-direction: column;
		gap: var(--ren-space-md);
	}

	.ren-drive-sidebar__storage {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ren-space-sm);
		margin-block-start: var(--ren-space-xs);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-snug);
		font-variant-numeric: tabular-nums;
	}
</style>
