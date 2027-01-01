<script lang="ts">
	import {
		AppShell,
		Button,
		Calendar,
		Card,
		Checkbox,
		Chip,
		Collapse,
		Context,
		ContextItem,
		createToaster,
		DatePicker,
		Dialog,
		Divider,
		Dropdown,
		DropdownItem,
		Facts,
		Fact,
		Fieldset,
		FileUpload,
		Heading,
		IconTile,
		Image,
		Input,
		List,
		ListItem,
		Loading,
		Message,
		PageSidebar,
		Person,
		Progress,
		Radio,
		SegmentedControl,
		Select,
		type SelectValue,
		SidebarHeader,
		Skeleton,
		StatusIndicator,
		Switch,
		Table,
		Tabs,
		TagOption,
		TimePicker,
		Toaster,
		Toolbar,
		Tooltip,
		Workspace,
		WorkspacePanel
	} from '../../src/lib';
	import Users from '@lucide/svelte/icons/users';

	// One view per group of checks in run.mjs; `said` is what the page heard.
	const { view }: { view: string } = $props();

	const toaster = createToaster({ duration: 0 });
	const fruits = Array.from({ length: 30 }, (_, i) => `Fruit ${i + 1}`);
	const people = ['Ana Quispe', 'Bruno Delgado', 'Karina Cusi'].map(
		(name, id) => ({ id, name })
	);

	let said = $state('');
	let open = $state(false);
	let reading = $state(false);
	let persistent = $state(false);
	let fruit = $state<SelectValue | null>('Fruit 20');
	let day = $state('2026-11-19');
	let hour = $state('09:00');
	let tab = $state('a');
	let context: Context | undefined = $state();
	let layers = $state(true);
	let width = $state<number>();
</script>

{#snippet menu(items = 2)}
	<Dropdown>
		{#snippet trigger(props)}
			<Button {...props} data-menu>Menu</Button>
		{/snippet}
		{#each { length: items }, i}
			<DropdownItem onclick={() => (said = `item ${i + 1}`)}>
				Item {i + 1}
			</DropdownItem>
		{/each}
	</Dropdown>
{/snippet}

{#if view === 'menu'}
	<p><button id="before">Before</button></p>
	{@render menu()}
	<p style:margin-top="200px">
		<button id="after" onclick={() => (said = 'outside')}>After</button>
	</p>
{:else if view === 'account'}
	<Dropdown>
		{#snippet trigger(props)}<Button {...props} data-menu>Ana</Button>{/snippet}
		<Person name="Ana Quispe" description="ana@example.com" />
		<Divider />
		{#each ['System', 'Light', 'Dark'] as theme (theme)}
			<DropdownItem icon={Users} selected={theme === 'Light'}>
				{theme}
			</DropdownItem>
		{/each}
		<Divider />
		<DropdownItem icon={Users} href="#profile">Profile</DropdownItem>
		<form>
			<DropdownItem icon={Users} color="danger" submit>Sign out</DropdownItem>
		</form>
	</Dropdown>
{:else if view === 'clipped'}
	<div
		id="scroller"
		style="height: 160px; overflow: auto; position: relative; transform: translateX(0)"
	>
		<div style="height: 600px; padding-top: 100px">{@render menu()}</div>
	</div>
{:else if view === 'edge'}
	<div style="position: fixed; right: 4px; bottom: 4px">{@render menu(6)}</div>
{:else if view === 'table'}
	<Table data={people} onrowclick={(row) => (said = `row ${row.name}`)}>
		{#snippet thead()}<th>Name</th><th>Actions</th>{/snippet}
		{#snippet row({ row })}
			<td><Person name={row.name} size="sm" /></td>
			<td>{@render menu()}</td>
		{/snippet}
	</Table>
{:else if view === 'select'}
	<div style:width="240px">
		<Select label="Fruit" options={fruits} bind:value={fruit} />
	</div>
	<p><button id="after">After</button></p>
{:else if view === 'dialog'}
	<div style:height="3000px">
		<button id="open" onclick={() => (open = true)}>Open</button>
		<button id="stay" onclick={() => (open = persistent = true)}>Open</button>
	</div>
	<Dialog bind:open {persistent} title="Edit" onclose={() => (said = 'closed')}>
		<Input label="Name" />
		<Select label="Fruit" options={fruits} bind:value={fruit} />
		<Button
			data-toast
			onclick={() => toaster.show({ title: 'Saved', message: String(fruit) })}
		>
			Save
		</Button>
	</Dialog>
	<Toaster {toaster} />
{:else if view === 'long'}
	<button id="open" onclick={() => (open = true)}>Open</button>
	<button id="read" onclick={() => (reading = true)}>Read</button>
	<button id="stay" onclick={() => (persistent = true)}>Agree</button>
	<Dialog bind:open={persistent} title="Agree">
		{#each fruits as label (label)}<Input {label} />{/each}
		{#snippet footer()}
			<!-- svelte-ignore a11y_autofocus -->
			<button id="agree" autofocus>Agree</button>
		{/snippet}
	</Dialog>
	<Dialog bind:open title="Enroll">
		{#each fruits as label (label)}<Input {label} name={label} />{/each}
	</Dialog>
	<Dialog bind:open={reading} title="Terms">
		{#each fruits as text (text)}<p>{`${text}, `.repeat(60)}</p>{/each}
	</Dialog>
	<div style:padding="12px">
		<Card><Calendar value={day} /></Card>
	</div>
{:else if view === 'tooltip'}
	<div style:padding="80px">
		<Tooltip text="Saves the draft">
			<button id="tip">Save</button>
		</Tooltip>
	</div>
	<button id="after">After</button>
{:else if view === 'context'}
	<div
		id="page"
		role="none"
		style:height="3000px"
		oncontextmenu={(event) => context?.open(event)}
	></div>
	<Context bind:this={context}>
		<ContextItem title="Copy" onclick={() => (said = 'copy')} />
		<ContextItem title="Paste" />
	</Context>
{:else if view === 'date'}
	<div style:width="260px">
		<DatePicker label="Due" bind:value={day} />
	</div>
	<p><button id="after">After</button></p>
{:else if view === 'time'}
	<div style:width="260px">
		<TimePicker
			id="hour"
			label="Start"
			min="08:00"
			max="18:30"
			step={900}
			bind:value={hour}
		/>
	</div>
	<p><button id="after">After</button></p>
{:else if view === 'live'}
	<Loading />
	<Button loading>Save</Button>
	<Skeleton lines={2} />
	<Progress indeterminate />
	<Progress value={40} animated />
	<StatusIndicator active pulse />
	<Image src="/never-there.png" alt="Late" loading="lazy" />
{:else if view === 'tabs'}
	<div style="width: 300px; margin-top: 1200px">
		<Tabs
			value={3}
			tabs={fruits.slice(0, 12).map((label, value) => ({ value, label }))}
		/>
	</div>
	<div style:height="1200px"></div>
{:else if view === 'collapse'}
	<Collapse name="faq" title="One">First answer</Collapse>
	<Collapse name="faq" title="Two">Second answer</Collapse>
	<Collapse title="Off" disabled>Never</Collapse>
{:else if view === 'files'}
	<div style:width="320px">
		<FileUpload onchange={(files) => (said = files[0]?.file.name ?? 'none')} />
	</div>
{:else if view === 'cards'}
	<div style:width="320px">
		<Card
			title="Students"
			href="#students"
			icon={Users}
			onclick={() => (said = 'card')}
		>
			{#snippet actions()}
				<button id="inner" onclick={() => (said = 'inner')}>More</button>
			{/snippet}
			<p>
				<span id="beside">Body</span>
				<button id="deep" onclick={() => (said = 'deep')}>Open</button>
			</p>
		</Card>
		<Message variant="filled">
			<p>See <a id="link" class="mine" href="#a">this</a></p>
			<Button href="#b">Go</Button>
		</Message>
	</div>
{:else if view === 'shell'}
	<AppShell
		items={[
			{ label: 'Home', href: '#home', icon: Users },
			{
				label: 'Cash',
				icon: Users,
				items: [
					{ label: 'Payments', href: '#payments', icon: Users, current: true },
					{ label: 'Closings', href: '#closings', icon: Users }
				]
			}
		]}
		onnavigate={(event, link) => {
			event.preventDefault();
			said = link.label;
		}}
	>
		{#snippet header()}
			<SidebarHeader
				name="Rivera and Daughters Trading Company"
				description="Admin"
			>
				{#snippet cover()}Workspace{/snippet}
			</SidebarHeader>
		{/snippet}
		<Heading level={1} title="Payments" />
		<PageSidebar title="Filters">
			{#snippet sidebar()}
				<Select label="Fruit" options={fruits} bind:value={fruit} />
			{/snippet}
			<button id="open" onclick={() => (open = true)}>Open</button>
			<div style:height="3000px"></div>
		</PageSidebar>
	</AppShell>
	<Dialog bind:open title="Edit"><Input label="Name" /></Dialog>
{:else if view === 'side'}
	<PageSidebar title="Filters">
		{#snippet sidebar()}
			<div style:height="900px"></div>
			<Button>Apply</Button>
		{/snippet}
		<div style:height="3000px"></div>
	</PageSidebar>
{:else if view === 'rows'}
	<List>
		{#each { length: 300 }, i}
			<ListItem
				title={`Row ${i + 1}`}
				onclick={() => (said = `row ${i + 1}`)}
			/>
		{/each}
	</List>
{:else if view === 'workspace' || view === 'bleed'}
	<Workspace bleed={view === 'bleed'}>
		{#snippet header()}
			<Toolbar title="Poster">
				<Button id="undo" size="sm" variant="ghost">Undo</Button>
				<Button size="sm" variant="ghost" disabled>Redo</Button>
				<SegmentedControl
					size="sm"
					value="b"
					options={['a', 'b', 'c'].map((value) => ({ value, label: value }))}
				/>
				{@render menu()}
			</Toolbar>
			<Toolbar aria-label="Show">
				<Button
					id="layers"
					size="sm"
					variant="ghost"
					pressed={layers}
					onclick={() => (layers = !layers)}
				>
					Layers
				</Button>
			</Toolbar>
		{/snippet}
		<WorkspacePanel
			id="start"
			side="start"
			title="Layers"
			bind:open={layers}
			bind:size={width}
		>
			<Select label="Fruit" options={fruits} bind:value={fruit} />
		</WorkspacePanel>
		<main id="stage"></main>
		<WorkspacePanel id="end" side="end" title="Look">
			<Input label="Name" />
		</WorkspacePanel>
		<WorkspacePanel id="bottom" side="bottom" title="Timeline">
			<p>Clips</p>
		</WorkspacePanel>
		{#snippet status()}<span id="width">{width}</span>{/snippet}
	</Workspace>
{:else if view === 'gradient'}
	{#each ['primary', 'secondary', 'success', 'warning', 'danger', 'info'] as const as color (color)}
		<Button variant="gradient" {color}>Save</Button>
	{/each}
	<Button variant="gradient" disabled>Off</Button>
{:else if view === 'actions'}
	<List>
		<ListItem title="Algebra" description="Order 1" icon={Users}>
			{#snippet trailing()}
				<Button size="sm" icon={Users} aria-label="Fewer" />
				<Chip>15 questions</Chip>
				{#each ['More', 'Up', 'Down', 'Remove'] as label (label)}
					<Button size="sm" icon={Users} aria-label={label} />
				{/each}
			{/snippet}
		</ListItem>
	</List>
{:else if view === 'wells'}
	<Card title="Course">
		<Message variant="filled">Hello</Message>
		<Fieldset legend="Days"><TagOption label="Monday" /></Fieldset>
		<List maxHeight="sm">
			{#each fruits as title (title)}
				<ListItem {title} description={'A long detail '.repeat(20)} />
			{/each}
		</List>
		<Collapse title="Topics" open>
			<Table data={people}>
				{#snippet row({ row })}
					<td>{row.name}</td>
					<td><Button size="sm">Edit</Button></td>
				{/snippet}
			</Table>
		</Collapse>
	</Card>
{:else if view === 'aside'}
	<div class="ren-grid ren-grid--aside">
		<aside>Filter</aside>
		<article>Results</article>
	</div>
	<SegmentedControl
		orientation="vertical"
		fullWidth
		options={['one', 'two'].map((value) => ({ value, label: value }))}
	/>
{:else if view === 'panels'}
	{#snippet form()}<input aria-label="Name" />{/snippet}
	<Tabs
		orientation="vertical"
		tabs={[
			{ value: 'a', label: 'First', content: form },
			{ value: 'b', label: 'Disabled', disabled: true },
			{ value: 'c', label: 'Last' }
		]}
	/>
	<Tabs
		tabs={[
			{ value: 'one', label: 'One' },
			{ value: 'two', label: 'Two' }
		]}
	>
		Shared
	</Tabs>
{:else if view === 'density'}
	<div class="ren-flex">
		<Input label="Search" />
		<Button variant="border">Find</Button>
	</div>
	<div class="ren-field-row">
		<Input label="Filter" />
		<Button>Apply</Button>
	</div>
{:else if view === 'layout'}
	<Heading
		level={1}
		title="A long title with an unbroken ABCDEFGHIJKLMNOPQRSTUVWXYZ"
		icon={Users}
	>
		{#snippet actions()}
			<Button variant="border">Cancel</Button>
			<Button>Save changes</Button>
		{/snippet}
	</Heading>
	<div class="ren-field-row">
		<Input type="search" aria-label="Search" />
		<small>3 of 3</small>
	</div>
	<div class="ren-grid ren-grid--cards">
		{#each ['One', 'A long card heading that needs more than a single line', 'Three'] as title (title)}
			<Card {title} selected={title === 'One'}>
				{#snippet media()}Cover{/snippet}
				<Fact
					icon={Users}
					label="Members"
					value="12"
					onclick={title === 'One' ? () => (said = title) : undefined}
				/>
				<Button>View</Button>
			</Card>
		{/each}
	</div>
	<Tabs
		tabs={[
			{ value: 'a', label: 'Overview' },
			{ value: 'b', label: 'History' }
		]}
	/>
{:else if view === 'grid'}
	<div id="grid" style="padding: 16px; display: grid; gap: 16px; width: 800px">
		<Heading level={1} title="Students" description="12" icon={Users} />
		<div style="display: flex; gap: 8px; align-items: center">
			{#each ['sm', 'md', 'lg', 'xl'] as const as size (size)}
				<Button {size} icon={Users}>Save</Button>
			{/each}
			<Chip>New</Chip>
			<Chip size="md">New</Chip>
			<IconTile icon={Users} />
		</div>
		<Input label="Name" icon={Users} hint="As in the document" />
		<Select label="Fruit" options={fruits} bind:value={fruit} />
		<div style="display: flex; gap: 16px">
			<Checkbox label="One" checked />
			<Switch label="Two" checked />
			<Radio label="Three" value="a" group="a" />
		</div>
		<SegmentedControl
			value="a"
			options={['a', 'b'].map((value) => ({ value, label: value }))}
		/>
		<Tabs
			bind:value={tab}
			tabs={['a', 'b'].map((value) => ({ value, label: value }))}
		/>
		<List>
			<ListItem
				title="One"
				description="Detail"
				icon={Users}
				onclick={() => {}}
			/>
			<ListItem title="Two" onclick={() => {}} />
			<ListItem title="Three" />
		</List>
		<Facts>
			<Fact label="Due" value="S/ 250" /><Fact label="Paid" value="S/ 0" />
		</Facts>
		<Card title="Card" description="Detail">
			<Person name="Ana Quispe" description="Detail" />
		</Card>
		<Table data={people} compact />
	</div>
{/if}

<output id="said">{said}</output>
