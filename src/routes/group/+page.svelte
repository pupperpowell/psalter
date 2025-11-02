<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	onMount(() => {
		if (browser) {
			const shortcode = localStorage.getItem('psalter_shortcode');
			if (shortcode) {
				goto(`/${shortcode}`);
			} else {
				goto('/');
			}
		}
	});
</script>

<div class="min-h-screen bg-gray-50 p-8">
	<div class="max-w-md mx-auto">
		<p class="text-gray-600">Redirecting...</p>
	</div>
</div>