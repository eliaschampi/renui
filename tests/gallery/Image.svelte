<script lang="ts">
	import { Image } from '../../src/lib';

	import { PICTURE } from './picture';
</script>

<div style="width: 160px">
	<Image src={PICTURE} alt="Cover" ratio="4/3" loading="eager" />
</div>
<Image
	src={PICTURE}
	alt="Fixed"
	width={80}
	height={60}
	radius="full"
	loading="eager"
/>
<Image
	src={PICTURE}
	height={50}
	fit="contain"
	radius="none"
	zoom
	loading="eager"
/>
