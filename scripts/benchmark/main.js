import { flushSync, mount, unmount } from 'svelte';
import '@renui/svelte/styles';
import Charts from './Charts.svelte';
import Controls from './Controls.svelte';
import Records from './Records.svelte';
import Storefront from './Storefront.svelte';

const VIEWS = {
	controls: Controls,
	records: Records,
	storefront: Storefront,
	charts: Charts
};
const target = document.querySelector('#app');
const frame = () => new Promise(requestAnimationFrame);
let view;

/** Does one step and lets the browser paint what came of it. */
window.step = async (name, step) => {
	if (step === 'mount') view = mount(VIEWS[name], { target });
	else if (step === 'unmount') await unmount(view);
	else {
		const done = view.steps[step]();
		flushSync();
		await done;
	}
	flushSync();
	await frame();
	await frame();
};

document.documentElement.dataset.ready = '';
