<script lang="ts">
	import { browser } from '$app/environment';
	import GroupViewer from '$lib/components/GroupViewer.svelte';
  import KathismataRotation from '$lib/components/KathismataRotation.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	
	// Get current username from localStorage
	let currentUsername = $state<string | null>(null);
	
	// Initialize username immediately if in browser
	if (browser) {
		currentUsername = localStorage.getItem('psalter_username');
	}
	
	$effect(() => {
		if (browser) {
			currentUsername = localStorage.getItem('psalter_username');
		}
	});
</script>

<main class="min-h-screen p-8">
	<GroupViewer {data} />
	<KathismataRotation
		participants={data.group.numberOfParticipants}
		users={data.users.map(u => `${u.firstName} ${u.lastName}`)}
		usernames={data.users.map(u => u.username)}
		currentUsername={currentUsername}
		startDate={data.group.startDate}
		endDate={data.group.endDate}
	/>
</main>