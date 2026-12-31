<script lang="ts">
	import { Message, MessageList } from '../../src/lib';
</script>

<MessageList aria-label="Chat">
	<Message name="Ana" time="10:00">Hello</Message>
	<Message align="end" variant="filled" color="primary">Hi</Message>
	<Message variant="outline" grouped>Again</Message>
	<Message variant="ghost">{#snippet footer()}Seen{/snippet}Bye</Message>
</MessageList>
