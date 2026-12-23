<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { navigation: en.navigation, skipToContent: en.skipToContent };
</script>

<script lang="ts">
	import Menu from '@lucide/svelte/icons/menu';
	import PanelLeft from '@lucide/svelte/icons/panel-left';
	import '../../styles/disclosure.css';
	import '../../styles/drawer.css';
	import { useRenLocale } from '../../i18n';
	import { createOverlay } from '../../utils/overlay.svelte';
	import Button from '../Button/Button.svelte';
	import Glyph, { CHEVRON_DOWN } from '../Icon/Glyph.svelte';
	import Icon from '../Icon/Icon.svelte';
	import NavFlyout from './NavFlyout.svelte';
	import type { AppShellProps, NavItem, NavLink } from './types';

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
		class="ren-shell__item"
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
		class="ren-shell__nav ren-drawer ren-tone"
		aria-label={label}
		tabindex="-1"
		onclick={leave}
	>
		{#if header}<div class="ren-shell__head">{@render header()}</div>{/if}

		<ul class="ren-shell__list ren-scrollbar ren-scroll-contain">
			{#each items as item, index (item.label)}
				<li>
					{#if 'items' in item}
						{@const current = currentIn(item) !== undefined}
						<!-- `name` keeps one group open: the one with the current page, until
						     another is opened. -->
						<details class="ren-disclosure" name={navId} open={current}>
							<summary
								class="ren-shell__item"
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
									class="ren-shell__item"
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

	<header class="ren-shell__bar">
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
	</header>

	<main id={mainId} class="ren-shell__main ren-flow" tabindex="-1">
		{@render children?.()}
	</main>
</div>

<style>
	/* Document scrolling lets routers restore position and mobile bars retract. */
	.ren-shell {
		--ren-shell-edge: var(--ren-layout-shell-padding);
		--ren-sticky-top: calc(var(--ren-safe-area-top) + var(--ren-navbar-height));
		display: grid;
		grid-template: auto minmax(0, 1fr) / minmax(0, 1fr);
		isolation: isolate;
		min-block-size: 100dvh;
		padding-inline: max(var(--ren-shell-edge), var(--ren-safe-area-left))
			max(var(--ren-shell-edge), var(--ren-safe-area-right));
	}

	/* What is scrolled to, or focused, stops short of the bar. */
	:global(:root:has(.ren-shell)) {
		scroll-padding-block-start: calc(
			var(--ren-navbar-height) + var(--ren-space-lg)
		);
	}

	.ren-shell__skip {
		position: fixed;
		inset: var(--ren-shell-edge) auto auto var(--ren-shell-edge);
		z-index: 3;
		padding: var(--ren-space-xs) var(--ren-space-md);
		background: var(--ren-color-surface-raised);
		border-radius: var(--ren-radius-control);
		color: var(--ren-color-primary);
		font-weight: var(--ren-font-weight-semibold);
		text-decoration: none;
	}

	.ren-shell__skip:focus {
		box-shadow: var(--ren-shadow-lg);
	}

	.ren-shell__skip:not(:focus) {
		translate: 0 -200%;
	}

	/* ---------------------------------------------------------------- Navigation */
	/* The frame is the canvas itself: only what the page is about is paper. */
	.ren-shell__nav {
		z-index: 2;
		flex-direction: column;
		overflow: hidden;
		background: var(--ren-color-canvas);
		border: 0;
	}

	.ren-shell__nav:popover-open {
		display: flex;
		border-radius: var(--ren-surface-radius);
		box-shadow: var(--ren-shadow-xl);
	}

	/* What it holds fits the width it finds (SidebarHeader does). */
	.ren-shell__head {
		container-type: inline-size;
		flex-shrink: 0;
		padding: var(--ren-space-sm);
	}

	.ren-shell__list {
		flex: 1;
		padding: var(--ren-space-sm);
		overflow: hidden auto;
	}

	.ren-shell__list,
	.ren-shell__sub {
		display: grid;
		align-content: start;
		gap: var(--ren-space-2xs);
		list-style: none;
	}

	/* Its pages start under the name of the group. */
	.ren-shell__sub {
		--ren-icon-size: var(--ren-icon-sm);
		margin: var(--ren-space-2xs) 0 0;
		padding-inline-start: calc(var(--ren-icon-md) + var(--ren-space-xs));
	}

	.ren-shell__item {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--ren-space-sm);
		inline-size: 100%;
		min-block-size: var(--ren-control-height-md);
		padding: var(--ren-space-2xs) var(--ren-space-sm);
		background: none;
		border: var(--ren-border-width-thin) solid transparent;
		border-radius: var(--ren-radius-control);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-base);
		font-weight: var(--ren-font-weight-medium);
		line-height: var(--ren-line-height-tight);
		text-align: start;
		text-decoration: none;
		cursor: pointer;
		transition: var(--ren-transition-control);
	}

	.ren-shell__item:hover {
		color: var(--ren-color-text);
		background: var(--ren-color-hover);
	}

	.ren-shell__item[aria-current] {
		color: var(--ren-color-text);
		font-weight: var(--ren-font-weight-semibold);
		--ren-icon-color: var(--ren-control-accent);
	}

	/* The page you are on is lit, as a chosen tab is. An open group shows its
	   current page inside: only that one is. */
	.ren-shell__item[aria-current]:not([open] > *) {
		background: var(--ren-color-surface-raised);
		border-color: var(--ren-color-edge);
		box-shadow: var(--ren-shadow-sm);
	}

	summary > :global(.ren-icon:last-child) {
		--ren-icon-size: var(--ren-icon-sm);
		color: var(--ren-color-text-muted);
	}

	.ren-shell__label {
		flex: 1;
		min-inline-size: 0;
		overflow-x: clip;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.ren-shell__badge {
		/* As wide as tall at least: one figure sits in a circle. */
		min-inline-size: calc(1lh + 2 * var(--ren-space-3xs));
		padding: var(--ren-space-3xs) var(--ren-space-2xs);
		background: var(--ren-tone-strong);
		border-radius: var(--ren-radius-full);
		color: var(--ren-tone-ink);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-semibold);
		font-variant-numeric: tabular-nums;
		text-align: center;
	}

	.ren-shell__fly {
		display: none;
	}

	.ren-shell__fly :global(.ren-floating) {
		--ren-icon-size: var(--ren-icon-sm);
	}

	.ren-shell__caption {
		padding: var(--ren-space-2xs) var(--ren-space-xs);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-semibold);
	}

	/* ------------------------------------------------------------ Bar and content */
	/* The page fades into the canvas as it goes under the bar. */
	.ren-shell__bar {
		position: sticky;
		inset-block-start: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: var(--ren-space-2xs);
		min-inline-size: 0;
		min-block-size: var(--ren-navbar-height);
		padding-block-start: var(--ren-safe-area-top);
		padding-inline: var(--ren-layout-content-padding);
		background: var(--ren-color-canvas);
	}

	.ren-shell__bar::after {
		content: '';
		position: absolute;
		inset: 100% 0 auto;
		block-size: var(--ren-space-md);
		background: linear-gradient(var(--ren-color-canvas), transparent);
		pointer-events: none;
	}

	/* The first glyph lines up with the content below. */
	.ren-shell__bar > :global(.ren-button) {
		margin-inline-start: calc(var(--ren-space-xs) * -1);
	}

	.ren-shell__bar > :global(.ren-shell__fold) {
		display: none;
	}

	.ren-shell__title {
		flex: 1;
		min-inline-size: 0;
		overflow-x: clip;
		font-size: var(--ren-font-size-lg);
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-snug);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.ren-shell__end {
		display: flex;
		align-items: center;
		gap: var(--ren-space-sm);
		min-inline-size: 0;
	}

	.ren-shell__main {
		--ren-flow-gap: var(--ren-layout-gap);
		isolation: isolate;
		inline-size: 100%;
		max-inline-size: var(--ren-container-width-2xl);
		min-inline-size: 0;
		margin-inline: auto;
		padding: var(--ren-space-md) var(--ren-layout-content-padding)
			var(--ren-space-3xl);
		outline: none;
	}

	/* --------------------------------------------------------------- Wide screens */
	@media screen and (width > 64rem) {
		.ren-shell {
			grid-template-columns: var(--ren-sidebar-width) minmax(0, 1fr);
			column-gap: var(--ren-shell-edge);
			transition: grid-template-columns var(--ren-duration-base)
				var(--ren-easing-default);
		}

		.ren-shell__bar,
		.ren-shell__main {
			grid-column: 2;
		}

		.ren-shell__bar > :global(.ren-shell__open) {
			display: none;
		}

		.ren-shell__bar > :global(.ren-shell__fold) {
			display: inline-flex;
		}

		.ren-shell__nav:not(:popover-open) {
			grid-area: 1 / 1 / span 2;
			inset-block-start: 0;
			display: flex;
			block-size: 100dvh;
		}

		/* The rail: an icon each, its name beside it under the pointer or the focus,
		   and the pages of a group in a surface of their own. */
		.ren-shell--rail {
			grid-template-columns: var(--ren-sidebar-width-collapsed) minmax(0, 1fr);
		}

		.ren-shell--rail .ren-shell__nav:not(:popover-open) {
			.ren-shell__head {
				padding-inline: 0;
			}

			.ren-shell__list {
				padding-inline: var(--ren-space-2xs);
			}

			details {
				display: none;
			}

			.ren-shell__fly {
				display: block;
			}

			:is(li, .ren-shell__fly) > .ren-shell__item {
				justify-content: center;
				padding-inline: 0;
				anchor-name: --ren-shell-item;
				anchor-scope: --ren-shell-item;

				.ren-shell__label {
					position: fixed;
					position-anchor: --ren-shell-item;
					position-area: inline-end;
					margin-inline-start: var(--ren-space-2xs);
					padding: var(--ren-space-2xs) var(--ren-space-xs);
					background: var(--ren-color-surface-elevated);
					border-radius: var(--ren-radius-tooltip);
					box-shadow: var(--ren-shadow-md);
					color: var(--ren-color-text);
					font-size: var(--ren-font-size-xs);
					font-weight: var(--ren-font-weight-medium);
					transition: opacity var(--ren-duration-fast) var(--ren-easing-default);
				}

				&:not(:hover, :focus-visible) .ren-shell__label,
				&:has(+ :popover-open) .ren-shell__label {
					opacity: 0;
					pointer-events: none;
				}

				.ren-shell__badge {
					position: absolute;
					inset: var(--ren-space-2xs) var(--ren-space-2xs) auto auto;
					min-inline-size: var(--ren-space-xs);
					block-size: var(--ren-space-xs);
					padding: 0;
					background: var(--ren-control-accent, var(--ren-color-primary));
					font-size: 0;
				}
			}
		}
	}

	@media print {
		.ren-shell__skip,
		.ren-shell__bar {
			display: none;
		}
	}
</style>
