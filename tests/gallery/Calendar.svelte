<script lang="ts">
	import { Calendar, setRenLocale } from '../../src/lib';

	setRenLocale({ timeZone: 'UTC', now: new Date('2026-11-05T12:00:00Z') });
</script>

<Calendar value="2026-11-19" min="2026-11-03" />
<Calendar range start="2026-11-10" end="2026-11-19" />
<Calendar type="month" value="2026-11" />
