import { mount } from 'svelte';
import '../../src/lib/styles/index.css';
import App from './App.svelte';

mount(App, {
	target: document.querySelector('#app')!,
	props: { view: new URLSearchParams(location.search).get('view') ?? '' }
});
document.documentElement.dataset.ready = '';
