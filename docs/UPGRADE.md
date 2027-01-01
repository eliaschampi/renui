# Upgrade

Changes for applications upgrading RenUI, including the package rename from Lumi UI 1.x.

## 5.0.0 → 5.0.1

Patch release: no prop, token, class or entry point changes, and no code of yours has to. Install it with `bun add --exact @renui/svelte@5.0.1`.

- A menu is as tall as what it holds, up to 72% of the window. It stopped at 21rem, so that of an account hid 12px and cut its last action. Its `Divider`s keep the room of a menu, not that of a page.
- What a `ListItem` has at its end wraps inside the row. On a phone, the last of several buttons was cut.
- Menus, lists and tooltips name `anchor-visible` beside `anchors-visible`, its name until Chrome 157, Safari 27 and Firefox 162. Chrome says in the console that the old one is deprecated. It has to stay while the [browsers we support](../README.md#browser-support) know no other.

## 4.x → 5.0.0

The CSS of RenUI leaves Svelte. Each component has a plain stylesheet, written with classes of its own and inside a cascade layer, so it draws any HTML that wears them. **Existing props, events and import paths still work.** It is a major release because it changes who wins between your CSS and ours.

### Update to 5.0

1. Save screenshots with the data, the permissions and the theme that you will compare with.
2. Set `"@renui/svelte": "^5.0.0"` and `"svelte": "^5.57.0"` or later, and install. Nothing in your components changes. The newest Svelte weighs more, 4.5 KB in a small shop of SvelteKit, so measure your app before and after.
3. Search the CSS of the app for rules on bare elements (`a`, `button`, `table`), with the next section at hand.
4. From a RenUI checkout, run the codemod. In an app that is past 2.x it changes nothing: it names every class of RenUI that the app uses and that is no longer there.

   ```bash
   bun scripts/migrate-3.0.mjs <app-dir> --list
   ```

An app on 2.3 goes straight to 5.0: the codemod writes the new version. Read [2.3 → 3.0.0](#23--300) first, then [3.x → 4.0.0](#3x--400), and this section last.

### Who wins now

|                                               | 4.0                                                    | 5.0                                             |
| --------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------- |
| Your CSS against the rules of a component     | The heavier selector, and the hash of Svelte added two | **Yours**, always, unless you put it in a layer |
| A utility or layout class against a component | The component: the class did nothing                   | **The class**                                   |
| Two components that change each other         | The heavier selector or, in a tie, the last one loaded | One of them, whatever loads first: no ties      |

- A global rule of yours on a bare element, such as `a { color: inherit }`, reaches the components now, also inside `:where()`. Put your defaults in the layer of ours, below every component: `@layer ren.base { .shop a { color: inherit } }`.
- A class such as `ren-justify--start` on a `Button` starts to work. Look at the ones you had forgotten.
- An `!important` that was there to beat a component can go.

### What looks different

Desktop control heights are now 28, 32, 40, 48 and 56px from `xs` through `xl`. Touch sizes are unchanged. A medium field with a label adds 12px. Use `ren-field-row` to align a medium button with that field. In a regular `ren-flex` the button keeps its own height.

A `Fieldset` places its legend on the outline. The `border` button carries its tone along its bottom edge. The gradient stays within its tone. Dark fields retain their inset background on focus, and unselected options use a quieter fill. The bead of a `Switch` stretches under a press towards the side it will go to, and holds still with reduced motion.

These defects of 4.0 are gone; [the review](./REFACTOR_REVIEW.md#500-review--2026-12-31) tells what was compared:

- A `Table` that a page puts in a cell of another one keeps its own look.
- A chosen row of a `Table` keeps its color on a stripe and under the pointer.
- A `Button` that is a link keeps its own ink in a filled `Message`.
- A `Collapse` inside one of `size="lg"` keeps its own size.
- A `FileUpload` inside a `Card` that is a link takes files on all of its area.
- In forced colors a `Checkbox` draws one tick, not two.
- Muted text reads 4.5:1 or more with any brand. A red one left the name of a field at 4.4:1. `--ren-color-text-muted` is one point firmer wherever it is used, in both themes and in your CSS too.
- `Workspace` gives its panels their measure in Safari, which let what is inside push them wider.
- `Dialog` starts on its first control in Safari and Firefox too.

### Class names

A part that borrowed the name of another component, or the tag of its element, has a class of its own now. They are not a contract, but a selector of yours may name one:

| 4.0                                                                        | 5.0                                                                |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `.ren-workspace__panel` and its `--start`, `--end`, `--bottom`, `--open`   | `.ren-workspace-panel` and the same modifiers                      |
| `.ren-workspace__pane`, `__head`, `__title`, `__body`, `__grip`, `__close` | `.ren-workspace-panel__pane`, and the same for the others          |
| `.ren-table--stripe`, `--hover`, `--clickable`                             | `.ren-table__grid--stripe`, `--hover`, `--clickable`, on `<table>` |
| `.ren-table--layout-fixed`                                                 | `.ren-table__grid--fixed`, on `<table>`                            |
| `.ren-card__above`, `.ren-message__time`, `.ren-donut-chart__legend-label` | Nothing: no rule used them                                         |
| `.ren-radio-option-list--gap-2xs`                                          | Nothing                                                            |

### New

- `@renui/svelte/bun`: pages and islands on `Bun.serve`, without a framework. An app that does not import it runs the same, though it installs Rolldown, some 27 MB that only a build uses. [Pages on Bun](./BUN.md).
- `@renui/svelte/styles/all.css`: every stylesheet in one file, for a page [without Svelte](./GUIDE.md#without-svelte).
- TypeScript 6 and 7 accept `import '@renui/svelte/styles'`, and each of its sheets, without a declaration of yours. The types work from 5.9.

The files of the package moved to `dist/src` and `dist/types`. Only a path that goes around its entry points, as in `node_modules/@renui/svelte/dist/styles`, has to change: `dist/src/styles`.

## 3.x → 4.0.0

A new look under the same names: glass and light. **No prop, event, export or entry point goes away**, so most apps change the version and read their pages. It is a major release because every screen looks different and some CSS hooks are gone.

### Update to 4.0

1. Save screenshots with the data, the permissions and the theme that you will compare with.
2. Set `"@renui/svelte": "^4.0.0"` and install.
3. From a RenUI checkout, run the codemod. In an app that is past 2.x it changes nothing: it names every token and class of RenUI that the app uses and that is no longer there.

   ```bash
   bun scripts/migrate-3.0.mjs <app-dir> --list
   ```

4. Look for opaque backgrounds of your own on `<html>` or on whatever wraps the page: they hide the light behind the glass. For a plain page, declare `--ren-ambient: none` after the styles of RenUI.
5. Read the app in both themes, on a phone and printed, with the next list at hand.

### What looks different

- **Surfaces.** Cards, tables and the navigation are translucent panes over a still light of your brand, with a thread of light on their edge by day too. What is read on them is a brighter tile, what is pressed stands up and what is typed in is etched. What opens over the page is solid. Nothing is blurred.
- **Beads.** `Slider`, `StatusIndicator`, the points of a chart and a chosen `TagOption` share the mark of `Radio`: a ring of the tone around a point of light. A status that is off is a hollow ring, and every status is 12px wide, not 8. `IconTile`, the icon of an `EmptyState` with a tone and that of a selected row are round lights.
- **Waiting.** `Loading` and every spinner are two panes that pass through one another. `Progress animated` runs bands of light along its fill. An `Image` that has not arrived is a still pane, no longer a skeleton.
- **Rows.** A `List` and the navigation of `AppShell` share one row: 48px high, with a mark as wide as a small avatar. The column of the navigation is 1rem wider (`--ren-sidebar-width`), so its names keep the room they had. Up, Down, Home and End walk the rows that lead somewhere. Rows out of view are not laid out, so a row clips what it paints outside itself.
- **Switchers.** `Tabs`, `SegmentedControl` and `ToggleGroup` fade where more options wait. The first two keep what is chosen in the middle.
- **`TimePicker`** opens a clock of its own, which offers only the times that `min`, `max` and `step` take. Under a finger it opens the picker of the platform. It is still an `<input type="time">`: typing, validation and reset do not change.
- **`Dialog`** starts on its first control, also when its content scrolls, and that content fades at the edge where more of it waits.
- **Charts** write the readout at the point being read, not under the pointer, and a screen reader hears each point.
- **`Table`.** The column of actions is glass until something passes under it.
- **On paper** a page leaves out the light and the navigation.

### New

- `Workspace`, `WorkspacePanel` and `Toolbar` frame a tool that edits: panels to resize, hide and bring back around a canvas. [Guide §4](./GUIDE.md#workspace).
- Tokens for the CSS of an app: `--ren-color-pane`, `--ren-color-tile`, `--ren-sheen`, `--ren-etch` and, inside `.ren-tone`, `--ren-bead`, `--ren-tone-groove` and `--ren-tone-glow`. [Guide §6](./GUIDE.md#surface-ladder) tells what each part is for.
- Two keys of the built-in copy, `workspacePanels` and `workspaceResize`. An app with a whole `RenMessages` of its own gets them from its type check.

### CSS hooks

| 3.x                                                                                       | 4.0                                                              |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `--ren-table-paper`                                                                       | `--ren-table-ground`                                             |
| `--ren-loading-size`                                                                      | `--ren-spinner-size`                                             |
| `--ren-well-lab`                                                                          | `--ren-well-lc`: lightness and chroma, with the hue of the brand |
| `--ren-track-bg`, `--ren-list-pad`, `--ren-dialog-cover`, `--ren-dialog-line`             | Nothing: remove them                                             |
| `.ren-list-item--selected`                                                                | `.ren-row--on`                                                   |
| `.ren-bar-chart__bar` and its modifiers                                                   | `.ren-bar-chart__bars`: one shape for all of them                |
| `.ren-loading__track`, `.ren-loading__arc`, `.ren-loading__indicator`, `.ren-time-picker` | Nothing                                                          |
| `@keyframes ren-spin`                                                                     | Declare one of your own                                          |

Three tokens keep their name and mean something else:

- `--ren-color-surface` is the opaque color of a pane, not white paper. For a surface of your own, use the class `.ren-surface`, or `--ren-color-pane` with `--ren-color-edge` as its border.
- `--ren-color-edge` is visible by day too.
- `--ren-key-bg` is the brightest ground, whatever holds the key. Since 5.0 that is so by day; at night it is the ground of a tile.

### What it costs

- Everything together weighs 8% more. Three fifths of that are the new components, which only the apps that import them download. [Weight](../README.md#lightweight-contract).
- Text over glass is smoothed in grays. On Windows with a low-density screen it was smoothed in colors, so letters look slightly lighter.
- A browser without scroll timelines ends what scrolls in a clean cut instead of a fade.

## 2.3 → 3.0.0

A **breaking release**: names say what things are, the browser does what used to take JavaScript, and every measure sits on a whole pixel. There are no aliases and no compatibility layer; a codemod rewrites what can be decided by a program and lists the rest with its place.

### Update an app

1. Start from the locked 2.3.x release with a clean working tree and passing checks. Save screenshots with the same data, permissions and theme you will use for comparison.
2. From a RenUI checkout, run the codemod. It works on the app's git files, tracked or not, and exits 1 while something needs a decision.

   ```bash
   bun scripts/migrate-3.0.mjs <app-dir>           # dry run: every change and problem
   bun scripts/migrate-3.0.mjs <app-dir> --write   # rewrite the files
   bun scripts/migrate-3.0.mjs <app-dir> --list    # name every place, not the first three
   ```

3. Go through its `error:` and `manual:` lines with the recipes below.
4. Install, format, and run the type check, the build and the tests. The type check finds what travels inside objects, which the codemod does not follow.
5. Read the app in both themes and on a phone. [What changes on screen](#what-changes-on-screen) lists what to expect.

Browsers: Chrome and Edge 131, Safari 26, Firefox 147 ([Baseline 2026](../README.md#browser-support)). RenUI has no fallback for older ones.

### Migración de Aeduca y FactSur

Migra una aplicación a la vez en una rama limpia. Conserva las rutas, las acciones, los permisos y los colores del producto. Antes del cambio captura una lista, un formulario y una pantalla con importes en claro y oscuro a 390 y 1366 px. Incluye nombres largos y una cuenta con permisos limitados.

Desde RenUI, elige una de las dos rutas. Mantén el manifiesto en 2.x hasta ejecutar la conversión.

```bash
app=../aeduca
# Para FactSur usa app=../factsur/web
bun scripts/migrate-3.0.mjs "$app" --list
bun scripts/migrate-3.0.mjs "$app" --write --list
git -C "$app" diff --stat
```

El código de salida 1 indica que quedan decisiones pendientes y puede aparecer tras escribir los archivos. Con la versión nueva en el manifiesto, el script solo comprueba. Revisa cada diagnóstico en su contexto. Si la versión aún no está publicada, prueba un paquete local generado con `bun pm pack` en una copia desechable. Para integrar, instala la versión publicada y confirma el manifiesto y el lockfile juntos, sin rutas locales.

**Primero el marco compartido.** Carga `@renui/svelte/styles` una vez y conserva las semillas de marca después de los estilos. Retira `styles/patterns.css`. Usa un solo `AppShell` para barra, navegación y contenido. Comprueba navegación móvil, teclado y vuelta atrás antes de continuar. Si falta una capacidad compartida, corrígela en RenUI con una prueba. Evita selectores privados, copias de componentes y ajustes CSS por pantalla.

**Aeduca**

- En `resources/js/Layouts/DashboardLayout.svelte`, pasa a `AppShell` los enlaces visibles de `lib/navigation.ts`. Conserva el enlace activo más específico, el portal del alumno, el contador de mensajes y la delegación de enlaces de Inertia. Una pulsación debe producir una sola visita.
- En Sedes conserva el dato interactivo. Sustituye el botón que envolvía `InfoItem` y su snippet por el siguiente bloque. La ficha conserva el valor cuando no hay permiso para abrirla. Mantén las acciones de elegir y editar aparte.
- En Ciclos usa el encabezado de `Card` para el nombre y su pie para acciones. Compara las barras de progreso entre títulos de una y tres líneas. Verifica que cambiar de pestaña conserve las ediciones. En Caja usa `Facts` con un `Fact` por importe y comprueba el ocultamiento de saldos, los filtros y la exportación.

```svelte
<Fact
	label="Usuarios asignados"
	icon={UsersIcon}
	color="info"
	value={branch.employees_count ?? 0}
	aria-label={`Usuarios asignados a ${branch.name}: ${branch.employees_count ?? 0}`}
	onclick={can_view_catalog ? () => usersDialog?.open(branch) : undefined}
/>
```

**FactSur Web**

- En `src/routes/(app)/[tenant=slug]/+layout.svelte` conserva el slug, los permisos y la sección activa. Elimina el layout padre únicamente si al quitar la importación de patrones solo reenvía `children`. En `CompanySwitcher` usa `SidebarHeader` como disparador y comprueba tanto el acceso a la misma sección como el regreso al inicio de la empresa de destino cuando corresponda.
- Migra `FilteredPage` una vez. Usa `Heading` para título y acciones, y `PageSidebar` para filtros y resultados. Con un `id` en `PageSidebar`, el botón de filtros sigue en el encabezado y no aparece dos veces. Comprueba que a 390 px sigan accesibles filtros, menú y acción principal. Conserva la paleta azul y orquídea en `ren-theme.css`.
- Verifica `MoneyCard` con importes largos, el cambio de empresa y el menú dentro del diálogo de venta. La prueba aislada de una tarjeta no cubre el flujo de venta.

**Cierre.** Repite `bun scripts/migrate-3.0.mjs "$app" --list` y resuelve los diagnósticos. Ejecuta los controles del proyecto y `pnpm --dir "$app" run check` y `pnpm --dir "$app" run build`. Compara las mismas capturas y acciones antes de extender el cambio. Mide por separado los bytes transferidos y la respuesta a las interacciones.

### Names

| 2.x                                   | 3.0                    | Why                                                                          |
| ------------------------------------- | ---------------------- | ---------------------------------------------------------------------------- |
| `PageHeader`, `Title`                 | `Heading` with `level` | One heading for a page (1) and a section (2, 3…); the size follows the level |
| `InfoItem`                            | `Fact`, inside `Facts` | A name and its value: a `<dl>`, not a grid of `<div>`s                       |
| `UserInfo`                            | `Person`               | Someone, by their face and name                                              |
| `IconBadge`                           | `IconTile`             | A tile holding an icon; a badge counts things                                |
| `DashboardSection`, `QuickAccessCard` | `Card`                 | They were cards                                                              |
| `Sidebar`, `SidebarItem`, `Navbar`    | `AppShell`             | One frame drawn from your data                                               |
| `subtitle`                            | `description`          | One word for the second line, everywhere                                     |
| `iconColor`                           | `color`                | A component has one tone                                                     |

### Recipes

**The frame of an app.** `AppShell` takes the navigation as data and draws the column, its rail, the drawer of a phone, the bar and `<main>`. Remove the layout classes, the overlay, the collapsed and open states and their effects.

```svelte
<AppShell {items} bind:rail title={page.data.title}>
	{#snippet header()}
		<SidebarHeader name={user.name} description={user.role} src={user.photo} />
	{/snippet}
	{#snippet actions()}
		<UserMenu {user} />
	{/snippet}
	{@render children()}
</AppShell>
```

An item is a link (`label`, `href`, `icon`, `current`, `badge`) or a group (`label`, `icon`, `items`). The document scrolls now, not a box inside the shell: SvelteKit restores and resets the position by itself, and `position: sticky` counts from `--ren-sticky-top`, the height of the bar. With a router that needs its own call, such as Inertia's, use `onnavigate`.

Where the header switches something, such as the company or the branch, it is the button itself: give `SidebarHeader` an `onclick`, or make it the trigger of a `Dropdown` with `{#snippet trigger(props)}<SidebarHeader {...props} … />{/snippet}`.

**The account menu.** A `Person` as the first thing in the `content` of a `Dropdown`, then its `DropdownItem`s.

**A page with a side.** `PageSidebar` holds both columns: what was beside the side goes inside it. On a phone the side is a drawer, and the component draws the button that opens it. Remove the two-column classes, the button in the heading (`ren-page-sidebar__mobile-trigger`) and, unless something else opens it, the state. There is no `drawer` snippet, and a `DriveSidebar` in the side has no `closable` or `onclose`.

To keep the button in the heading, name the side and point the button at it. The browser opens the drawer, so it needs neither `onclick` nor state:

```svelte
<Heading level={1} title="Payments">
	{#snippet actions()}
		<Button popovertarget="filters" class="ren-page-sidebar__open">
			Filters
		</Button>
	{/snippet}
</Heading>

<PageSidebar id="filters" title="Payment filters">
	{#snippet sidebar()}
		<Fieldset legend="State">…</Fieldset>
	{/snippet}
	<Table … />
</PageSidebar>
```

A side that is no drawer, such as the card of a person beside their record, is a `ren-grid ren-grid--aside`: the narrow column is the second one, or an `<aside>` that comes first.

**What the page is about** (`ren-filter-summary`). A `Card` lit by its tone. `--secondary`, `--warning`… become `color`, `__meta` becomes `actions`; `--compact` and `--split` need nothing.

```svelte
<Card
	lit
	level={2}
	color="secondary"
	eyebrow="Current list"
	title={section}
	description={cycle}
>
	{#snippet actions()}<Chip color="primary">{total} enrolled</Chip>{/snippet}
</Card>
```

**A section and its actions** (`ren-section-toolbar`). `<Heading level={2} title description>` with `actions`, or the `title`, `description` and `actions` of the `Card` that holds it.

**A name and its detail.** Two spans in a stack become the text and a `<small>`. In a cell of a `Table` that is all; elsewhere give the pair its own block.

```svelte
<td>{row.name}<small>DNI {row.dni}</small></td>
<td><a href="/students/{row.code}">{row.name}</a><small>{row.phone}</small></td>
```

With a face it is a `Person` (`name`, `description`, `src`, `href`, `size="sm"` in a table).

**Rows** (`ren-item-row`, `ren-metric-rank-row`, `ren-result-list`). `List` with `ListItem`: `title`, `description`, `leading`, `trailing`, and `href` or `onclick` with `selected` when the row is a choice. `maxHeight` makes it scroll.

**Fields and buttons in a line** (`ren-form-action-row`, `ren-inline-filters`, `ren-toolbar-field`). Put them straight inside `ren-field-row`; a field sizes itself, so its wrapper goes. A field in the `actions` of a `Card` or a `Heading` needs no wrapper either.

**Groups of a sidebar** (`ren-page-sidebar__section`, `__label` and `__radio-group`). `<Fieldset legend>` around fields, or a `List` that starts with a `ListHeader`. Choices are `<Radio option>` rows in a `ren-radio-option-list`.

**A total** (`ren-total-box`). The `tfoot` snippet of the `Table` it sums up.

**A dialog that works.** `persistent`, `hideClose` and `closeOnEscape` with the same flag are `busy`: nothing closes the dialog until it is done. `persistent` alone keeps a draft: only its buttons close it, not Escape or a press outside. A dialog that does both takes both: `persistent={draft} busy={saving}`.

**The brand.** The default colors changed. To keep those of 2.x, declare the seeds the codemod prints:

```css
:root {
	--ren-brand-primary: oklch(54% 0.21 261);
	--ren-brand-secondary: oklch(54% 0.21 322);
	--ren-status-success: oklch(54% 0.121 158);
	--ren-status-info: oklch(54% 0.09 210);
}
```

The canvas and the ink still follow the primary seed.

### Gone

| 2.x                                                | 3.0                                                                                      |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `styles/patterns.css` and its layer `ren.patterns` | Remove the import; the recipes above replace its classes                                 |
| Utilities with no user left in a page              | The codemod names each one; write it in your own CSS, with the token it used             |
| `portal`                                           | A popover or a `<dialog>` lies above the page without moving in it                       |
| `--ren-z-*`                                        | What opens over the page is in the top layer, above every number: count your own from 1  |
| `--ren-focus-ring`, `--ren-control-focus-shadow`   | Remove the rule: the keyboard gets one outline everywhere, and `outline-offset` moves it |
| `hoverable` and `clickable` of cards               | A card answers the pointer when it has `href` or `onclick`                               |
| `SegmentedControl iconOnly`                        | Leave out the `label` of an option and give it an `ariaLabel`                            |
| `Dialog scrollable`, `hideClose`, `closeOnEscape`  | The body always scrolls; see `busy` and `persistent`                                     |
| `Progress striped`                                 | `animated`, which runs bands along the fill since 4.0                                    |
| `layout` of `InfoItem`                             | A `Fact` has one layout                                                                  |

### Behavior

- A custom trigger of `Dropdown` has to put its props on a native `<button>` (`Button` and `SidebarHeader` do): the browser opens the menu through `popovertarget`.
- `Context onopen` receives the event and the data of what was pressed.
- `onupload` of `DriveFileUploader` receives `report(percent)` after the file. A function of yours with an optional second parameter, such as a name, takes the report for it: pass `(file) => upload(file)`.
- A `Dialog` is a native `<dialog>` at the end of the body, with no `role` written: in scripts and tests select `dialog`, not `[role="dialog"]`, which finds nothing and says nothing.
- `Select` and `DatePicker` can be cleared unless they are `required`; `clearable={false}` still decides.
- `height` of `DashboardChart` and `DashboardBarChart` is the least they measure: they grow with the card or the column that holds them.
- `Collapse` is a `<details>`: those that share a `name` close each other, and find-in-page opens them.
- `Card` is `spaced` by default and `Chip` is `sm`. The codemod writes out `spaced={false}` and `size="md"` where an app relied on the old defaults: look at each and drop it where the new one reads better.
- An app with its own copy of `RenMessages` gets the changed keys from its type check.

### What changes on screen

- **The root is 16px**, the size the reader chose, not 14px. RenUI drew its scales again for it, on whole pixels; `rem` values of the app's own CSS grow by 14% and are worth a look.
- **Light instead of lines.** Cards, menus and fields have no outline by day: paper stands on the canvas, fields are wells. A box that an app draws with `--ren-color-border` looks out of place now: use `--ren-color-surface-inset` for its ground, or `--ren-color-edge` for its border. The navigation, the bar and a level-one heading are paper too.
- **The name of a field is inside it.** A field with a `label` is 56px high instead of a label over 40px. In a `ren-field-row` or a `ren-flex` a button takes the height of the fields beside it.
- **Air by default.** `AppShell`, `Dialog` and the side of `PageSidebar` space what they hold. A `ren-stack` inside them still decides its own gap; a margin added by hand to make up for the old shell can go.
- **Color.** Lavender and graphite on a canvas that takes its hue from the brand, with cerulean for information and vermilion for danger. An app with its own seeds keeps them; only the canvas and the ink follow its primary, unless it declares them. The ink on a bright fill is a deep shade of it, not black.
- **Facts.** The label of a `Fact` is small text, not capitals. Each fact has a ground of its own, on the canvas and on a card.
- **Tables.** Names, rows and paging are one sheet of paper, so a `Card` around a `Table` can go. What a cell says wraps before the table scrolls, and the buttons of the last cell stay in view when it does.
- **Action color.** All button variants use the primary tone by default. Set `color="secondary"` for a secondary action. Tooltips remain neutral.
- **Icons take the size of the text or the control that holds them.** `Icon` has no default size of its own.
- **On a phone** menus, lists and date pickers open as a sheet at the bottom.
- **Reduced motion** changes things at once, without shorter transitions in between.

## 3.0 → 3.1.0

Minor release: one value is added and nothing is removed or renamed. Install it with `pnpm add --save-exact @renui/svelte@3.1.0`, then run the app's type check and build. It includes the fixes of 3.0.1, and the codemod for 2.3 writes this version.

- `Button variant="gradient"` is back, after 3.0 took it out. It is `filled` with a light on its top corner, drawn from the solid of its `color`, so it follows any brand. An app that went through the codemod of 3.0 has those buttons as `filled`: put the variant back where it should stand out. An app still on 2.3 keeps it.

## 3.0.0 → 3.0.1

Patch release. No component props, tokens or entry points are removed or renamed; no code changes are required. Install the exact release with `pnpm add --save-exact @renui/svelte@3.0.1`, then run the app's type check and build.

- `List`, `Fieldset` and an unchosen `TagOption` have a well for their ground, so they are told apart from the card that holds them. Remove a ground or a padding that an app drew around them to make up for it.
- `PageSidebar` has no scroll bar of its own on a wide screen. It follows the page, and one taller than the window goes up until its end is in view.
- `List maxHeight` keeps its rows at their own height and scrolls them, also when their text wraps.
- A neutral `Message variant="filled"` takes `--ren-key-bg` from what holds it, so a thread on a well can set it to `--ren-color-lit`.
- The column of actions of a `Table` takes the ground of the dialog or the well that holds it.

## 2.3.0 → 2.3.1

Patch release. No component props, tokens or entry points are removed or renamed; no code changes are required. Install the exact release with `pnpm add --save-exact @renui/svelte@2.3.1`, then run the app's type check and build.

- `Message` clamps its bubble to the content column (`max-inline-size: 100%`), so a long unbreakable child such as a file name inside a button wraps or ellipsises instead of widening the list.
- `Button` lets its label span shrink (`min-inline-size: 0`), so an ellipsis inside a button stays inside the control on narrow screens.
- `DriveFilePreview` accepts a minimal `DriveFilePreviewItem` (`code`, `name`, `type`, `size`, `mime_type`, `updated_at`) instead of requiring the full `DriveFileItem`; `DriveFileItem` still satisfies it. The component is generic over the item type, so `ondownload` keeps the caller's file type. `DriveFilePreviewItem` is exported from `@renui/svelte` and `@renui/svelte/drive`.

## 2.2 → 2.3.0

### TimePicker

`TimePicker` now renders a native time input. It accepts exact times and uses the same field, keyboard focus, hint and error treatment as `Input`. Keep your existing `bind:value`, label and form name. The slot list and its props were removed in 2.3.0. A dependency range of `^2` or `^2.2.0` can resolve this release on the next dependency update, so migrate affected fields before updating.

```svelte
<TimePicker
	label="Start time"
	name="start"
	bind:value={start}
	min="08:00"
	max="17:00"
/>
```

Replace `interval` (minutes) with native `step` (seconds) if the form should validate increments. With `min="08:00"`, `step={900}` validates quarter hours starting at 08:00. The browser also handles overnight bounds, such as `min="22:00" max="02:00"`. Use `Select` with explicit options when the permitted times form a fixed list. Remove list-specific `searchable`, `noDataText`, `onopen`, `onclose` and `hour12` props. Use `label` or `aria-label` in place of a custom `placeholder`, and set the field width through its `class`. The native editor follows the browser and operating system's clock conventions.

### Update a consumer

1. In the directory that contains the app's `package.json`, run `pnpm list @renui/svelte svelte --depth 0`. RenUI 2.3.0 requires Svelte `^5.56.4`. For an app on 2.1, apply the [2.2 migration](#21--220) for `DateRangeFilter` and custom `RenMessages` before continuing.
2. Find direct uses, wrappers and re-exports with `rg -n 'TimePicker|TimePickerProps' src`. Update any slot-list props as described above. `Input type="time"` already uses the native editor.
3. Once 2.3.0 is on npm, use the install and verification commands below. For another app, `pnpm add --save-exact @renui/svelte@2.3.0` installs this exact release. Run that app's type check and production build.
4. Confirm the installed version with `pnpm list @renui/svelte --depth 0`. Test any affected form with a time such as `09:07`, then commit the app's manifest, lockfile and any migrated call sites together.

Coedula, Faztore and Factsur Web lock RenUI at 2.2.0, so all three can go straight to 2.3.0. Their manifests specify pnpm 10.33.2 and Node 22.12 or later. Coedula and Factsur lock Svelte at 5.56.10 and Faztore at 5.56.4. Run the commands from the listed directory with the app's usual development environment.

| App and directory        | Current RenUI range | Update and verify                                                                    |
| ------------------------ | ------------------- | ------------------------------------------------------------------------------------ |
| Coedula, repository root | `^2.2.0`            | `pnpm add '@renui/svelte@^2.3.0'` · `pnpm run check && pnpm run build`               |
| Faztore, repository root | `2.2.0`             | `pnpm add --save-exact @renui/svelte@2.3.0` · `pnpm run typecheck && pnpm run build` |
| Factsur, `web/`          | `^2.2.0`            | `pnpm add '@renui/svelte@^2.3.0'` · `pnpm run check && pnpm run build`               |

- **Coedula.** Attendance and schedule forms already use `Input type="time"`. Check the Drive move dialog and its destination picker in both themes. The theme defines its own medium through extra-large shadows using RenUI's shared rim.
- **Faztore.** The sale composer already uses `Input type="time"`. Check its selectors and the catalog menu in both themes. Faztore supplies its own brand seeds, and the catalog menu consumes the shared overlay shadow.
- **Factsur Web.** There are no `TimePicker` fields to migrate. Check the company switcher and the dropdown inside the sale-result dialog in both themes. Factsur uses the updated default brand seeds over its own warm neutrals.

### Other changes

- Keep both `Card` and `DashboardSection` imports. `DashboardSection` now puts its heading and actions in Card's `.ren-card__header`. Update a custom selector only if it looked for the heading inside `.ren-card__content`. Its heading stays at `h3`, so Factsur's `Card` with `Title level={2}` can keep its existing heading hierarchy.
- `DashboardDonutChart` places its legend beside the ring when space allows. The legend includes small shares, and keyboard exploration highlights the matching entry. The center caption and value are available to assistive technology.
- Drive cards and lists show localized tag names. Cards with a click handler respond to Enter. When a double-click handler is supplied, Enter opens the file. The browser context menu is available on cards without a custom menu.
- `Collapse` uses the field corner radius and a short contact shadow. A disabled toggle leaves the open panel content at full contrast. Sender names and times wrap in `Message`, and a circular `Skeleton` keeps its diameter beside taller rows.
- The default azure and orchid brand colors have been adjusted. Field placeholder text uses the muted text color in both themes. The shared elevation scale gives cards a compact shadow and floating overlays a wider one.

## 2.1 → 2.2.0

Month picking and cross-component bug fixes, plus one **removal** shipped in this minor release by decision: `DateRangeFilter`. An app on a `^2` range receives it on its next update, so migrate the app first.

### Breaking changes

- **Removed `DateRangeFilter`** (and its `DateRangeFilterProps` type) in favor of `<DatePicker range bind:start bind:end>`. Where an explicit Apply button was used, place a `<Button>` next to `<DatePicker range>` (or trigger on `onchange`).
- **Removed unused locale keys** `apply`, `dateFrom`, and `dateTo` from `RenMessages`, `renEn`, and `renEs` (they were only consumed by `DateRangeFilter`).
- **Added locale keys** `monthPlaceholder`, `monthRangePlaceholder`, `calendarPreviousYear`, and `calendarNextYear` to `RenMessages`, `renEn`, and `renEs`. Apps providing a full custom `RenMessages` dictionary must add them and drop the three removed keys.

### New & improved

- **`DatePicker` & `Calendar` `type="month"`**: renders a compact 4×3 month grid with year switcher/stepper and `YYYY-MM` values (single or `range`), supporting `min`, `max`, `isDateDisabled`, keyboard navigation, and Spanish/English formatting. `formatDate('YYYY-MM', options)` now formats month strings zone-free.
- **`DriveFilePreview`**: renders the Download action only when `ondownload` is passed (previously rendered a no-op button).
- **CSP & a11y props**: `ColorSchemeScript` accepts `nonce`; `Navbar` accepts `aria-label`; `Tab` accepts `ariaLabel`; `NotificationColor` widens to `RenColor`; `TagOption.onclick` receives the `MouseEvent`.
- **Exports**: `@renui/svelte` now also exports `CalendarType`, `DropdownTriggerProps`, `RemoteSelectProps`, `RemoteSelectSearchParams`, and `RemoteSelectSearchParamValue`; `@renui/svelte/styles/switcher-group.css` is now listed in `package.json` `exports`.
- **Reliability fixes**: `ColorSchemeController` syncs across browser tabs via `storage` events; `RemoteSelect` keeps existing `?` query params on `endpoint` and cancels in-flight requests on close; `Select` filters when the typed text equals the selected label, leaves `Home`/`End` to the caret in searchable mode, and no longer throws when its options shrink; `Tooltip` opens no empty bubble; `DropdownItem submit` submits the enclosing form although the menu is portaled out of it, and a disabled link item drops `href`; `Table` disables select-all on empty tables and ignores `null`/object values in client search; `DatePicker` no longer submits a malformed value through its required form proxy and keeps `Tab` inside the open dialog; `Calendar` ignores malformed `min`/`max`; `Drive` URL/MIME/dotfile/DEL-char/size helpers hardened.

## 2.0 → 2.1.0

A minor release: no prop, token or entry point is removed or renamed.

- New: `DatePicker` (one date or a `range`), inline `Calendar`, and `TimePicker` (a `Select` of times). Values are `YYYY-MM-DD` / `HH:MM` strings, so native date and time inputs migrate without conversion. `DateRangeFilter` is unchanged.
- `Loading` draws a soft track with an arc that grows, shrinks and turns, instead of a ring around a pulsing dot. Props are unchanged; check screenshots that capture it.
- `Select` opens with its selected option centered in the list.
- `formatDate` returns `''` for an impossible date-only string such as `2026-02-31`; it used to roll over into the next month.
- `DriveFilePreview` frames a PDF only when its stored `mime_type` is `application/pdf` (the `.pdf` name counts only without one) and the browser has a PDF viewer, so phones get a message and Download instead of a blank frame. An image, video or audio file that fails to load shows the same message. PDFs get an "Open in new tab" action, use the `xl` dialog, and load once instead of on every move of the dialog while it opens. A copied preview component can be dropped.
- `Dialog` titles wrap long unbroken words, such as file names, instead of overflowing.
- New locale keys `datePlaceholder`, `dateRangePlaceholder`, `timePlaceholder`, `calendarPrevious`, `calendarNext`, `calendarMonth`, `calendarYear` ship in `renEs`, and `drivePreviewFailed`, `driveOpenInNewTab` in `renDriveEs`. An app with its own complete `RenMessages` or `RenDriveMessages` dictionary must add them.

## 1.x → 2.0.0

RenUI 2.0 is Lumi UI under a new name and a **breaking CSS release**. Component props and entry points are unchanged; names change, and applications that consume removed tokens must migrate. Lumen replaces decorative glass and gradient panels with opaque surfaces, shared tone roles, and a brand-tinted canvas. Its palette derives from CSS relative colors, which raises the [browser baseline](../README.md#browser-support) to Baseline 2024.

Includes the 1.2.1 fixes for narrow table pagination and scroll chaining. The current library targets left-to-right interfaces; RTL is not a supported contract.

### Rename

| Lumi UI 1.x                                                        | RenUI 2.0                                                        |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `@lumi-ui/svelte` and its subpaths (`/styles`, `/icons`, …)        | `@renui/svelte`, same subpaths                                   |
| `--lumi-*` tokens, `.lumi-*` classes, `lumi.*` cascade layers      | `--ren-*`, `.ren-*`, `ren.*`                                     |
| `Lumi*`, `lumi*`, `LUMI_*` names (`LumiColor`, `useLumiLocale`, …) | `Ren*`, `ren*`, `REN_*` (`RenColor`, `useRenLocale`, `renEn`, …) |
| Default color-scheme storage key `lumi-color-scheme`               | `ren-color-scheme`: default-key preferences reset once           |

### Codemod

It left the repository with 3.0: run it from a RenUI checkout at tag `v2.3.1`. The 1.x codemod rewrites the version to 2.2.0 and preserves the existing range operator. A range such as `^2.2.0` allows 2.3.0. Check the [2.3.0 migration](#22--230) if the app uses `TimePicker`.

```bash
node scripts/migrate-2.0.mjs <app-dir>           # dry run: every change and problem
node scripts/migrate-2.0.mjs <app-dir> --write   # rewrite files and move renamed paths
pnpm install                                     # package.json now asks for @renui/svelte
```

The codemod works on the app's git files, tracked or untracked (lockfiles excluded), and is idempotent:

- stops before any write when a `package.json` pins `@lumi-ui/svelte` older than 1.x: upgrade to 1.2.1 first with the codemods at tag `v1.2.1`;
- renames the package, imports, tokens, classes, layers, TypeScript names, file names and prose, without touching words such as `Illuminate`, `luminous`, `Lumen` or `Lumière`;
- moves renamed files and folders (`git mv` when tracked) and never overwrites: an existing destination is an `error:`;
- rewrites reads of removed tokens that have a one-to-one replacement (table below);
- checks every `--ren-*` token the app reads against RenUI: `error:` marks undefined tokens and `lumi` leftovers, `manual:` marks app overrides of tokens RenUI no longer defines, `info:` lists `ren-*` classes RenUI does not define (app-owned or removed).

It exits 1 until no `error:` or `manual:` line remains. Then run the app's `svelte-check`, build and tests.

### Token migration

The following tokens are removed; replace their uses and remove obsolete overrides. These replacements express the new visual role, not a pixel-identical rendering of 1.2. Names use the 2.0 prefix, as the codemod reports them.

| Removed token(s)                                                                              | Replacement / action                                                                                                       | Codemod   |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------- |
| `--ren-control-radius`                                                                        | `--ren-radius-control`                                                                                                     | rewritten |
| `--ren-color-border-glass`                                                                    | `--ren-color-border`                                                                                                       | rewritten |
| `--ren-gradient-app`                                                                          | `--ren-color-background`                                                                                                   | rewritten |
| `--ren-gradient-card`, `--ren-gradient-card-hover`                                            | `--ren-color-surface-card`, `--ren-color-surface-card-hover`                                                               | rewritten |
| `--ren-floating-surface-bg`, `--ren-floating-surface-border`, `--ren-floating-surface-shadow` | `--ren-color-surface-raised`, `--ren-color-border`, `--ren-shadow-md`; custom floating overrides belong on `.ren-floating` | rewritten |
| `--ren-color-surface-glass`, `--ren-color-surface-glass-strong`                               | `--ren-color-surface` or `--ren-color-surface-raised`                                                                      | reported  |
| `--ren-color-primary-50`                                                                      | `--ren-color-primary-bg` for soft semantic containers                                                                      | reported  |
| `--ren-color-gray-400`                                                                        | `--ren-color-text-muted` for secondary content                                                                             | reported  |
| `--ren-gradient-subtle`, `--ren-gradient-glass-sidebar`, `--ren-gradient-sidebar-header`      | Choose the owning `--ren-color-surface-*` role                                                                             | reported  |
| `--ren-state-bg-strength`                                                                     | Semantic `--ren-color-{role}-bg`, or `.ren-tone` with `--ren-tone-soft` / `--ren-tone-strong`                              | reported  |
| `--ren-border-width-accent`                                                                   | Choose a token from the standard thin/base/thick border scale                                                              | reported  |
| `--ren-gradient-card-sheen`, `--ren-card-sheen-opacity`, `--ren-sidebar-header-veil`          | Remove decorative layers                                                                                                   | reported  |
| `--ren-app-background-accent`, `--ren-app-pattern-size`, `--ren-app-pattern-line-color`       | Remove canvas decoration; custom patterns belong to the consumer                                                           | reported  |
| `--ren-blur-sm`, `--ren-surface-saturation`                                                   | Remove default blur/saturation overrides; cards retain the optional `--ren-surface-blur-filter` hook                       | reported  |

Component-internal tokens were removed as well (for example `--ren-shadow`, `--ren-blur-md`, the `--ren-gradient-glass-*` panels, the progress track and stripe tokens, and the unused `--ren-metric-rank-value-color` hook). The codemod reports any the app still reads; choose the role that owns the surface.

### Shared tone roles

Use semantic `color` props as before. For consumer CSS, `.ren-tone` anchors the primary tone, and `.ren-tone--secondary`, `--success`, `--warning`, `--danger` or `--info` selects another role. Apply the base class to every element that changes accent; otherwise derived custom properties inherit the ancestor's resolved tone.

- `--ren-tone-soft`, `--ren-tone-strong`, `--ren-tone-ink`: containers and their text; theme planes are controlled by `--ren-tone-{soft,strong,ink}-lc`.
- `--ren-tone-beam`: directional value fill derived from the solid and the shared `--ren-sun` / `--ren-dusk` seeds.
- `--ren-color-hover`: neutral hover wash; reserve semantic color for meaning and selection.

Theme seeds remain the customization entry point. Tone planes preserve hue while normalizing lightness/chroma; validate custom seeds and plane overrides in both themes.

### Light and dark surface changes

Light borders now mix ink at 7% (standard) and 12% (strong), and `--ren-control-shadow` is `none`. Dark keeps 10% / 16% borders and its inset control shadow. Focus tokens and keyboard outlines are unchanged by this adjustment; do not remove the focus indicator when removing decorative shadows.

### Visual checks for consumers

Review light/dark forms, navigation, status messages, tables and overlays. Switchers now use a recessed track with a raised active pill. Alerts use a soft status surface; notifications use a raised neutral surface with a solid status icon. The `.ren-bg--glass` utility remains available but renders an opaque surface. Progress and Slider share the directional beam; reduced motion and semantic values remain in place.

Check keyboard focus, disabled/loading states and responsive layouts after replacing tokens. Compare production bundles using the same toolchain and fixture; a smaller bundle is not proof of faster rendering.

Migration notes for Lumi UI releases before 1.2.1 remain in the git history at tag `v1.2.1`.
