<script lang="ts">
  import { onMount } from 'svelte';
  
  // Props
  let {
    psalms,
    bibleId = 'de4e12af7f28f599-01' // Default to English ESV
  }: {
    psalms: Array<{ number: number; verses?: string }>;
    bibleId?: string;
  } = $props();

  // TypeScript types based on API.Bible documentation
  interface Bible {
    id: string;
    name: string;
    abbreviation: string;
    description: string;
    language: {
      id: string;
      name: string;
    };
  }

  interface Passage {
    id: string;
    bibleId: string;
    orgId: string;
    content: string;
    reference: string;
    verseCount: number;
    copyright: string;
  }

  interface ApiResponse<T> {
    data: T;
    meta: {
      fums: string;
      fumsId: string;
      fumsJsInclude: string;
      fumsJs: string;
      fumsNoScript: string;
    };
  }

  // Component state
  let loading = $state(true);
  let error = $state<string | null>(null);
  let passages = $state<Passage[]>([]);
  let selectedBible = $state(bibleId);
  let availableBibles = $state<Bible[]>([]);
  let showBibleSelector = $state(false);

  // API key should be stored in environment variables
  const API_KEY = import.meta.env.VITE_API_BIBLE_KEY || '';
  const API_BASE = 'https://api.scripture.api.bible/v1';

  // Fetch available Bibles
  const fetchBibles = async (): Promise<Bible[]> => {
    if (!API_KEY) {
      throw new Error('API.Bible key not configured');
    }

    const response = await fetch(`${API_BASE}/bibles?language=eng`, {
      headers: {
        'api-key': API_KEY
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Bibles: ${response.statusText}`);
    }

    const data: ApiResponse<Bible[]> = await response.json();
    return data.data;
  };

  // Fetch a specific passage
  const fetchPassage = async (psalmNumber: number, verses?: string): Promise<Passage> => {
    if (!API_KEY) {
      throw new Error('API.Bible key not configured');
    }

    const passageId = verses
      ? `PSALMS.${psalmNumber}-${verses}`
      : `PSALMS.${psalmNumber}`;

    const url = `${API_BASE}/bibles/${selectedBible}/passages/${passageId}?content-type=html&include-verse-numbers=true&include-titles=true`;
    
    const response = await fetch(url, {
      headers: {
        'api-key': API_KEY
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Psalm ${psalmNumber}: ${response.statusText}`);
    }

    const data: ApiResponse<Passage> = await response.json();
    return data.data;
  };

  // Fetch all required passages
  const fetchAllPassages = async () => {
    loading = true;
    error = null;
    
    try {
      const passagePromises = psalms.map(psalm => 
        fetchPassage(psalm.number, psalm.verses)
      );
      
      const results = await Promise.all(passagePromises);
      passages = results;
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to fetch readings';
      console.error('Error fetching passages:', err);
    } finally {
      loading = false;
    }
  };

  // Load Bibles on mount
  onMount(async () => {
    try {
      const bibles = await fetchBibles();
      availableBibles = bibles;
      
      // Set default Bible if the provided one isn't available
      if (!bibles.find(b => b.id === selectedBible)) {
        selectedBible = bibles[0]?.id || '';
      }
      
      await fetchAllPassages();
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to initialize';
      loading = false;
    }
  });

  // Refetch passages when Bible changes
  $effect(() => {
    if (selectedBible && psalms.length > 0) {
      fetchAllPassages();
    }
  });

  // Format passage content for display
  const formatPassageContent = (content: string): string => {
    // The API returns HTML content, we'll render it as-is
    return content;
  };
</script>

<div class="p-6 max-w-4xl mx-auto space-y-6">
  <!-- Header with Bible selector -->
  <div class="flex items-center justify-between">
    <h2 class="text-2xl font-bold text-[rgb(var(--text-primary))]">Today's Readings</h2>
    
    <button
      onclick={() => showBibleSelector = !showBibleSelector}
      class="px-4 py-2 bg-[rgb(var(--primary-bg))] text-white rounded-lg hover:bg-[rgb(var(--primary-bg-hover))] transition-colors"
    >
      {availableBibles.find(b => b.id === selectedBible)?.abbreviation || 'Select Bible'}
    </button>
  </div>

  <!-- Bible selector dropdown -->
  {#if showBibleSelector}
    <div class="border border-[rgb(var(--border-secondary))] rounded-lg p-4 bg-[rgb(var(--bg-primary))]">
      <h3 class="font-semibold mb-3 text-[rgb(var(--text-primary))]">Choose Bible Translation</h3>
      <div class="grid gap-2 max-h-60 overflow-y-auto">
        {#each availableBibles as bible}
          <button
            onclick={() => {
              selectedBible = bible.id;
              showBibleSelector = false;
            }}
            class="text-left p-3 rounded border border-[rgb(var(--border-secondary))] hover:bg-[rgb(var(--bg-secondary))] transition-colors {selectedBible === bible.id ? 'border-[rgb(var(--primary-border))] bg-[rgb(var(--indigo-bg))]' : ''}"
          >
            <div class="font-medium text-[rgb(var(--text-primary))]">{bible.name}</div>
            <div class="text-sm text-[rgb(var(--text-secondary))]">{bible.abbreviation} • {bible.language.name}</div>
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Loading state -->
  {#if loading}
    <div class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[rgb(var(--primary-bg))]"></div>
      <span class="ml-3 text-[rgb(var(--text-secondary))]">Loading readings...</span>
    </div>
  {/if}

  <!-- Error state -->
  {#if error}
    <div class="bg-[rgb(var(--error-bg))] border border-[rgb(var(--error-border))] rounded-lg p-4">
      <h3 class="font-semibold text-[rgb(var(--error-text-light))] mb-2">Error Loading Readings</h3>
      <p class="text-[rgb(var(--error-text))]">{error}</p>
      <button
        onclick={fetchAllPassages}
        class="mt-3 px-4 py-2 bg-[rgb(var(--error-text-light))] text-white rounded hover:bg-[rgb(var(--error-text))] transition-colors"
      >
        Try Again
      </button>
    </div>
  {/if}

  <!-- Passages display -->
  {#if !loading && !error && passages.length > 0}
    <div class="space-y-8">
      {#each passages as passage, index}
        <div class="border border-[rgb(var(--border-secondary))] rounded-lg p-6 bg-[rgb(var(--bg-primary))]">
          <h3 class="text-xl font-semibold mb-4 text-[rgb(var(--text-primary))]">
            {passage.reference}
          </h3>
          
          <div
            class="prose prose-sm max-w-none text-[rgb(var(--text-primary))]"
          >
            {@html formatPassageContent(passage.content)}
          </div>
          
          {#if passage.copyright}
            <p class="text-xs text-[rgb(var(--text-tertiary))] mt-4 italic">
              {passage.copyright}
            </p>
          {/if}
        </div>
      {/each}
    </div>
  {/if}

  <!-- No passages state -->
  {#if !loading && !error && passages.length === 0}
    <div class="text-center py-12">
      <p class="text-[rgb(var(--text-secondary))]">No readings available for today.</p>
    </div>
  {/if}
</div>

<style>
  /* Custom styles for the prose content */
  :global(.prose h1),
  :global(.prose h2),
  :global(.prose h3) {
    color: rgb(var(--text-primary));
    font-weight: 600;
  }
  
  :global(.prose p) {
    color: rgb(var(--text-primary));
    line-height: 1.6;
  }
  
  :global(.prose .verse-number) {
    color: rgb(var(--text-tertiary));
    font-weight: 600;
    margin-right: 0.5em;
  }
</style>