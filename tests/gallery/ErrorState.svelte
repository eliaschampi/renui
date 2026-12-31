<script lang="ts">
	import { ErrorState } from '../../src/lib';
</script>

<ErrorState status={404} />
<ErrorState status={500} message="Try later" homeHref="/home" />
