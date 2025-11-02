<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	
	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="min-h-screen bg-[rgb(var(--bg-primary))] text-[rgb(var(--text-primary))]">
	{@render children?.()}
</div>
