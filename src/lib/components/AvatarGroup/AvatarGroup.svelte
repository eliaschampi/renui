<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { avatarGroup: en.avatarGroup };
</script>

<script lang="ts">
	import Avatar from '../Avatar/Avatar.svelte';
	import { AVATAR_SIZES } from '../Avatar/size';
	import { useRenLocale } from '../../i18n';
	import type { AvatarGroupProps } from './types';
	import './AvatarGroup.css';

	const {
		items = [],
		max = 4,
		total,
		size = 'sm',
		color = 'primary',
		class: className
	}: AvatarGroupProps = $props();

	const i18n = useRenLocale(COPY);

	const visible = $derived(items.slice(0, Math.max(0, max)));
	const count = $derived(Math.max(total ?? 0, items.length));
	const names = $derived(
		items
			.map((item) => item.name)
			.filter(Boolean)
			.join(', ')
	);
</script>

<!-- One summary for assistive tech; the avatars inside are decorative. -->
<span
	class={['ren-avatar-group', className]}
	style:--ren-avatar-size={AVATAR_SIZES[size]}
	role="img"
	aria-label={names
		? `${i18n.t.avatarGroup(count)}: ${names}`
		: i18n.t.avatarGroup(count)}
	title={names || undefined}
>
	{#each visible as item}
		<Avatar name={item.name} src={item.src} {size} {color} alt="" />
	{/each}
	{#if count > visible.length}
		<span class="ren-avatar-group__more">+{count - visible.length}</span>
	{/if}
</span>
