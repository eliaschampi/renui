<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { navigation: en.navigation, skipToContent: en.skipToContent };
</script>

<script lang="ts">
	import Menu from '@lucide/svelte/icons/menu';
	import PanelLeft from '@lucide/svelte/icons/panel-left';
	import '../../styles/disclosure.css';
	import '../../styles/drawer.css';
	import '../../styles/row.css';
	import { useRenLocale } from '../../i18n';
	import { createOverlay } from '../../utils/overlay.svelte';
	import { walkRows } from '../../utils/roving';
	import Button from '../Button/Button.svelte';
	import Glyph, { CHEVRON_DOWN } from '../Icon/Glyph.svelte';
	import Icon from '../Icon/Icon.svelte';
	import NavFlyout from './NavFlyout.svelte';
	import type { AppShellProps, NavItem, NavLink } from './types';
	import './AppShell.css';

	let {
		items,
		title,
		rail = $bindable(false),
		'aria-label': ariaLabel,
		header,
		actions,
		children,
		onnavigate
	}: AppShellProps = $props();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const navId = `ren-nav-${uid}`;
	const mainId = `ren-main-${uid}`;

	const label = $derived(ariaLabel ?? i18n.t.navigation);
	const pageName = $derived(title ?? items.map(currentIn).find(Boolean)?.label);

	let nav: HTMLElement | undefined = $state();

	const drawer = createOverlay(() => nav, {
		popover: 'auto',
		onshown: () => nav?.focus()
	});

	function currentIn(item: NavItem): NavLink | undefined {
		const links = 'items' in item ? item.items : [item];
		return links.find((link) => link.current);
	}

	// Following a link leaves whatever was open to reach it: a menu, the drawer.
	function leave({ target }: MouseEvent): void {
		const link = (target as Element).closest('a');
		if (!link) return;
		link.closest<HTMLElement>('[popover]')?.hidePopover();
		drawer.hide();
	}
</script>

{#snippet face(item: NavItem)}
	<Icon icon={item.icon} />
	<span class="ren-shell__label">{item.label}</span>
{/snippet}

{#snippet link(item: NavLink)}
	<a
		class={[
			'ren-shell__item ren-row ren-row--target ren-row__target',
			item.current && 'ren-row--on'
		]}
		href={item.href}
		aria-current={item.current ? 'page' : undefined}
		onclick={(event) => onnavigate?.(event, item)}
	>
		{@render face(item)}
		{#if item.badge}<span class="ren-shell__badge">{item.badge}</span>{/if}
	</a>
{/snippet}

<div class={['ren-shell', rail && 'ren-shell--rail']}>
	<a class="ren-shell__skip" href={`#${mainId}`}>{i18n.t.skipToContent}</a>

	<!-- One element for the column and for the drawer (styles/drawer.css). Enter on
	     a link also arrives here as a click. -->
	<nav
		bind:this={nav}
		id={navId}
		{...drawer.props}
		class="ren-shell__nav ren-drawer ren-surface ren-tone"
		aria-label={label}
		tabindex="-1"
		onclick={leave}
	>
		{#if header}<div class="ren-shell__head">{@render header()}</div>{/if}

		<ul
			class="ren-shell__list ren-scrollbar ren-scroll-contain"
			{@attach walkRows}
		>
			{#each items as item, index (item.label)}
				<li>
					{#if 'items' in item}
						{const current = $derived(currentIn(item) !== undefined)}
						<!-- `name` keeps one group open: the one with the current page, until
						     another is opened. -->
						<details class="ren-disclosure" name={navId} open={current}>
							<summary
								class="ren-shell__item ren-row ren-row--target ren-row__target"
								aria-current={current || undefined}
							>
								{@render face(item)}
								<Glyph d={CHEVRON_DOWN} />
							</summary>
							<div class="ren-disclosure__clip">
								<ul class="ren-shell__sub">
									{#each item.items as child (child.href)}
										<li>{@render link(child)}</li>
									{/each}
								</ul>
							</div>
						</details>
						{#if rail}
							<div class="ren-shell__fly ren-anchor">
								<button
									type="button"
									class={[
										'ren-shell__item ren-row ren-row--target ren-row__target',
										current && 'ren-row--on'
									]}
									aria-current={current || undefined}
									popovertarget={`${navId}-${index}`}
								>
									{@render face(item)}
								</button>
								<NavFlyout id={`${navId}-${index}`}>
									<p class="ren-shell__caption">{item.label}</p>
									{#each item.items as child (child.href)}
										{@render link(child)}
									{/each}
								</NavFlyout>
							</div>
						{/if}
					{:else}
						{@render link(item)}
					{/if}
				</li>
			{/each}
		</ul>
	</nav>

	<header class="ren-shell__top">
		<div class="ren-shell__bar ren-surface">
			<Button
				variant="ghost"
				icon={Menu}
				class="ren-shell__open"
				aria-label={label}
				popovertarget={navId}
			/>
			<Button
				variant="ghost"
				icon={PanelLeft}
				class="ren-shell__fold"
				aria-label={label}
				aria-controls={navId}
				aria-expanded={!rail}
				onclick={() => (rail = !rail)}
			/>
			<div class="ren-shell__title">{pageName}</div>
			<div class="ren-shell__end">{@render actions?.()}</div>
		</div>
	</header>

	<main id={mainId} class="ren-shell__main ren-flow" tabindex="-1">
		{@render children?.()}
	</main>
</div>
