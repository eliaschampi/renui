<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { avatar: en.avatar };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import { getInitials } from '../../utils/initials';
	import { AVATAR_SIZES } from './size';
	import type { AvatarProps } from './types';
	import './Avatar.css';

	const {
		name = '',
		src = '',
		alt,
		color = 'primary',
		size = 'md',
		class: className,
		children
	}: AvatarProps = $props();

	const i18n = useRenLocale(COPY);

	// Remembering the failed URL lets a new `src` retry without an effect.
	let failedSrc = $state('');
	const decorative = $derived(alt === '');
	const initials = $derived(
		name.length <= 2 && !/\s/.test(name)
			? name.toLocaleUpperCase()
			: getInitials(name)
	);
</script>

<span
	class={['ren-avatar', `ren-tone ren-tone--${color}`, className]}
	style:--ren-avatar-size={AVATAR_SIZES[size]}
	role={decorative ? undefined : 'img'}
	aria-label={decorative ? undefined : alt || name || i18n.t.avatar}
	aria-hidden={decorative || undefined}
>
	{#if src && src !== failedSrc}
		<img
			class="ren-avatar__picture"
			{src}
			alt=""
			loading="lazy"
			decoding="async"
			onerror={() => (failedSrc = src)}
		/>
	{:else if children}
		{@render children()}
	{:else}
		{initials}
	{/if}
</span>
