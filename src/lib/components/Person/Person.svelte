<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { unnamed: en.unnamed };
</script>

<script lang="ts">
	import '../../styles/identity.css';
	import { useRenLocale } from '../../i18n';
	import Avatar from '../Avatar/Avatar.svelte';
	import type { PersonProps } from './types';
	import './Person.css';

	const {
		name = '',
		description,
		src,
		size = 'md',
		color = 'primary',
		href,
		trailing,
		class: className
	}: PersonProps = $props();

	const i18n = useRenLocale(COPY);
	const shown = $derived(name.trim() || i18n.t.unnamed);
</script>

<div class={['ren-identity ren-person', `ren-identity--${size}`, className]}>
	<!-- Decorative: the visible name is the accessible text. -->
	<Avatar {name} {src} {size} {color} alt="" />
	<span class="ren-identity__text">
		{#if href}
			<a {href} class="ren-identity__name ren-identity__link">{shown}</a>
		{:else}
			<span class="ren-identity__name">{shown}</span>
		{/if}
		{#if description}
			<span class="ren-identity__detail">{description}</span>
		{/if}
	</span>
	{#if trailing}
		<span class="ren-identity__end ren-person__trailing">
			{@render trailing()}
		</span>
	{/if}
</div>
