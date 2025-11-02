<script lang="ts">
	import GroupCreator from '$lib/components/GroupCreator.svelte';
	import type { PageData } from './$types';

	let { data, form }: { data: PageData, form: any } = $props();
</script>

<main class="min-h-screen bg-[rgb(var(--bg-secondary))] p-8">
	<GroupCreator {data} {form} />
</main>