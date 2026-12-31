<script lang="ts">
	import { Pagination } from '../../src/lib';
</script>

<Pagination page={4} pages={12} />
<Pagination page={1} pages={3} size="md" href={(page) => `?page=${page}`} />
<Pagination page={2} pages={9} compact />
