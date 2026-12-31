import { mount } from 'svelte';
import '../../src/lib/styles/index.css';
import App from './App.svelte';

const asked = new URLSearchParams(location.search);
document.documentElement.dataset.theme = asked.get('theme') ?? '';

// A view of the checks, or everything one component may look like.
const look = asked.get('look');
const target = document.querySelector('#app')!;
if (look) {
	const pages = import.meta.glob<{ default: typeof App }>(
		'../gallery/*.svelte'
	);
	const { default: Page } = await pages[`../gallery/${look}.svelte`]();
	mount(Page, { target, props: { view: '' } });
} else mount(App, { target, props: { view: asked.get('view') ?? '' } });
document.documentElement.dataset.ready = '';
