<script lang="ts">
	import { AvatarPicker } from '../../src/lib';

	import { PICTURE } from './picture';

	const options = ['a', 'b', 'c'].map((value) => ({
		value,
		label: value,
		src: PICTURE
	}));
</script>

<AvatarPicker {options} value="b" name="face" />
