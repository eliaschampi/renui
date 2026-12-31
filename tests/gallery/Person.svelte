<script lang="ts">
	import { Person } from '../../src/lib';
</script>

<Person name="Ana Quispe" description="Owner" />
<Person name="Bruno" size="sm" href="#b">
	{#snippet trailing()}Now{/snippet}
</Person>
