<script lang="ts">
  import Readings from './Readings.svelte';
  import KathismataRotation from './KathismataRotation.svelte';
  import { extractPsalmsFromKathisma } from '../utils/psalmExtractor';
  import kathismataData from '../assets/kathismata.json';
  import type { Kathisma } from '../types/kathismata';

  // Example props for KathismataRotation
  let participants = 3;
  let users = ['Alice', 'Bob', 'Charlie'];
  let usernames = ['alice', 'bob', 'charlie'];
  let currentUsername = 'alice';
  let startDate = '2024-01-01';
  let endDate = '2024-12-31';

  // State for showing readings
  let showReadings = $state(false);
  let currentUserKathisma = $state<Kathisma | null>(null);

  // Extract psalms from current user's kathismata for readings
  let psalmsForReading = $derived(
    currentUserKathisma
      ? extractPsalmsFromKathisma(currentUserKathisma)
      : []
  );

  // Function to get current user's kathismata (this would normally come from the parent)
  function getCurrentUserKathismata() {
    // This is a simplified example - in reality, you'd get this from the KathismataRotation component
    const kathismata = kathismataData.kathismata;
    const daysElapsed = Math.floor((new Date().getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));
    const userIndex = usernames.indexOf(currentUsername || '');
    const kathismaIndex = (userIndex + daysElapsed) % kathismata.length;
    
    currentUserKathisma = kathismata[kathismaIndex] as Kathisma;
  }
</script>

<div class="p-6 max-w-6xl mx-auto space-y-8">
  <div class="text-center">
    <h1 class="text-3xl font-bold text-[rgb(var(--text-primary))] mb-4">
      Psalter Reading Schedule
    </h1>
    <p class="text-[rgb(var(--text-secondary))] mb-6">
      This example shows how to integrate the Readings component with the KathismataRotation component.
    </p>
    
    <button
      onclick={() => {
        getCurrentUserKathismata();
        showReadings = !showReadings;
      }}
      class="px-6 py-3 bg-[rgb(var(--primary-bg))] text-white rounded-lg hover:bg-[rgb(var(--primary-bg-hover))] transition-colors"
    >
      {showReadings ? 'Hide' : 'Show'} Today's Readings
    </button>
  </div>

  <!-- Kathismata Rotation Component -->
  <div class="border border-[rgb(var(--border-secondary))] rounded-lg p-6 bg-[rgb(var(--bg-primary))]">
    <h2 class="text-xl font-semibold mb-4 text-[rgb(var(--text-primary))]">Reading Schedule</h2>
    <KathismataRotation 
      {participants}
      {users}
      {usernames}
      {currentUsername}
      {startDate}
      {endDate}
    />
  </div>

  <!-- Readings Component -->
  {#if showReadings && psalmsForReading.length > 0}
    <div class="border border-[rgb(var(--border-secondary))] rounded-lg p-6 bg-[rgb(var(--bg-primary))]">
      <h2 class="text-xl font-semibold mb-4 text-[rgb(var(--text-primary))]">Today's Scripture Readings</h2>
      <Readings psalms={psalmsForReading} />
    </div>
  {/if}

  <!-- Instructions -->
  <div class="bg-[rgb(var(--indigo-bg))] border border-[rgb(var(--indigo-border))] rounded-lg p-6">
    <h3 class="text-lg font-semibold mb-3 text-[rgb(var(--indigo-text))]">How to Use This Integration</h3>
    <ol class="list-decimal list-inside space-y-2 text-[rgb(var(--text-primary))]">
      <li>The <strong>KathismataRotation</strong> component shows the reading schedule for your group</li>
      <li>Click "Show Today's Readings" to display the actual Psalm content</li>
      <li>The <strong>Readings</strong> component fetches the scripture text from API.Bible</li>
      <li>You can select different Bible translations using the dropdown</li>
      <li>The component handles loading states, errors, and displays formatted scripture text</li>
    </ol>
    
    <div class="mt-4 p-3 bg-[rgb(var(--bg-primary))] rounded border border-[rgb(var(--border-secondary))]">
      <p class="text-sm text-[rgb(var(--text-secondary))]">
        <strong>Note:</strong> To use this with real API calls, you need to set up an API.Bible key 
        in your environment variables as <code>VITE_API_BIBLE_KEY</code>.
      </p>
    </div>
  </div>
</div>