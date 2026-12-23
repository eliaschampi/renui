import { flushSync, mount, unmount } from 'svelte';
import '@renui/svelte/styles';
import Controls from './Controls.svelte';
import Records from './Records.svelte';

const VIEWS = { controls: Controls, records: Records };
const target = document.querySelector('#app');
const frame = () => new Promise(requestAnimationFrame);
let view;

/** Does one step and lets the browser paint what came of it. */
window.step = async (name, step) => {
	flushSync(() => {
		if (step === 'mount') view = mount(VIEWS[name], { target });
		else if (step !== 'unmount') view.steps[step]();
	});
	if (step === 'unmount') await unmount(view);
	await frame();
	await frame();
};

document.documentElement.dataset.ready = '';
