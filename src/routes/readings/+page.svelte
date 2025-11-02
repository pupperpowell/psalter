<script lang="ts">
  import Readings from '$lib/components/Readings.svelte';

  // Example psalms for testing
  let examplePsalms = [
    { number: 1 },
    { number: 23 },
    { number: 51, verses: "1-10" }
  ];
</script>

<div class="p-6 max-w-4xl mx-auto">
  <h1 class="text-3xl font-bold text-[rgb(var(--text-primary))] mb-6">
    Scripture Readings Demo
  </h1>
  
  <div class="bg-[rgb(var(--indigo-bg))] border border-[rgb(var(--indigo-border))] rounded-lg p-6 mb-6">
    <h2 class="text-lg font-semibold mb-3 text-[rgb(var(--indigo-text))]">About This Demo</h2>
    <p class="text-[rgb(var(--text-primary))] mb-4">
      This page demonstrates the Readings component with example Psalms. The component fetches 
      actual scripture text from the API.Bible service.
    </p>
    
    <div class="p-3 bg-[rgb(var(--bg-primary))] rounded border border-[rgb(var(--border-secondary))]">
      <p class="text-sm text-[rgb(var(--text-secondary))]">
        <strong>Note:</strong> To use this with real API calls, you need to set up an API.Bible key 
        in your environment variables as <code>VITE_API_BIBLE_KEY</code>.
      </p>
    </div>
  </div>

  <Readings psalms={examplePsalms} />
</div>