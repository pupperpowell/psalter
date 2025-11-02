<script lang="ts">
  import { browser } from '$app/environment';
  import kathismataData from '../assets/kathismata.json';

  let {
    participants,
    users,
    usernames,
    currentUsername,
    startDate,
    endDate
  }: {
    participants: number;
    users: string[];
    usernames: string[];
    currentUsername: string | null;
    startDate: string;
    endDate: string;
  } = $props();

  const kathismata = kathismataData.kathismata;
  
  // State for day offset
  let dayOffset = $state(0);
  
  // Find the index of the current user
  const getCurrentUserIndex = () => {
    if (!currentUsername) return -1;
    return usernames.findIndex(u => u === currentUsername);
  };

  // Helper: check if current date is before start date
  const isBeforeStartDate = () => {
    const start = new Date(startDate);
    const now = new Date();
    const offsetDate = new Date(now.getTime() + (dayOffset * 24 * 60 * 60 * 1000));
    return offsetDate < start;
  };

  // Helper: calculate days elapsed since start
  const getDaysElapsed = () => {
    const start = new Date(startDate);
    const now = new Date();
    const diff = now.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24)) + dayOffset;
  };

  // Helper: calculate estimated reading time
  const getEstimatedReadingTime = () => {
    const numPeople = users.length;
    const totalKathismata = 20; // Total kathismata
    
    // Calculate kathismata per person based on actual users
    let kathismataPerPerson;
    if (numPeople > totalKathismata) {
      // If more than 20 people, each gets 1 kathisma (with some overlap)
      kathismataPerPerson = 1;
    } else {
      kathismataPerPerson = Math.max(1, Math.ceil(totalKathismata / numPeople));
    }
    
    const minTime = kathismataPerPerson * 5; // 5 minutes per kathisma
    const maxTime = kathismataPerPerson * 8; // 8 minutes per kathisma
    return { min: minTime, max: maxTime, perPerson: kathismataPerPerson };
  };

  // Helper: total number of days in group period
  const getTotalDays = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)));
  };

  // Calculate current assignments
  const getAssignments = () => {
    const daysElapsed = getDaysElapsed();
    const numPeople = users.length;
    const totalKathismata = kathismata.length;

	/**
	 * First, divide the kathismata into numPeople groups of roughly even size, in order. 
	 * For three people, it will be three groups; two with seven kathismata and one with six.
	 * For eleven people, it will be eleven groups, ten with two kathismata and one with one.
	 * For twenty people, it will be twenty groups of one kathismata.
	 * Then assign each group to a person.
	 * Offset these assignments by one for every daysElapsed.
	 */
	
    // Handle case where there are more people than kathismata
    if (numPeople > totalKathismata) {
      // When there are more people than kathismata, assign one kathisma per person
      // and loop back around when we run out
      const assignments: Assignment[] = [];
      for (let i = 0; i < numPeople; i++) {
        // Calculate which kathisma this user gets today (with offset)
        const kathismaIndex = (i + daysElapsed) % totalKathismata;
        
        assignments.push({
          user: users[i],
          kathismata: [kathismata[kathismaIndex]]
        });
      }
      return assignments;
    }
    
    // Calculate base size of each group and how many groups need one extra
    const baseSize = Math.floor(totalKathismata / numPeople);
    const remainder = totalKathismata % numPeople;
    
    // Create groups of kathismata
    const groups: typeof kathismata[] = [];
    let startIndex = 0;
    
    for (let i = 0; i < numPeople; i++) {
      // First 'remainder' groups get one extra kathisma
      const groupSize = i < remainder ? baseSize + 1 : baseSize;
      groups.push(kathismata.slice(startIndex, startIndex + groupSize));
      startIndex += groupSize;
    }
    
    // Create assignments with offset based on days elapsed
    const assignments: Assignment[] = [];
    for (let i = 0; i < numPeople; i++) {
      // Calculate which group this user gets today (with offset)
      // Changed from (i - daysElapsed) to (i + daysElapsed) to make it go forward
      const groupIndex = (i + daysElapsed) % numPeople;
      
      assignments.push({
        user: users[i],
        kathismata: groups[groupIndex]
      });
    }
    
    return assignments;

  };

  // Type definition for assignments
  type Assignment = {
    user: string;
    kathismata: typeof kathismata;
  };
  
  // State and derived values using Svelte 5 runes
  let assignments = $state<Assignment[]>([]);
  let readingTime = $derived(getEstimatedReadingTime());
  let beforeStart = $derived(isBeforeStartDate());
  let currentDay = $derived(getDaysElapsed());
  
  // Effect to update assignments when dependencies change
  $effect(() => {
    // Track all dependencies that affect assignments
    dayOffset;
    users;
    usernames;
    currentUsername;
    startDate;
    endDate;
    
    assignments = isBeforeStartDate() ? [] : getAssignments();
  });
</script>

<div class="p-6 max-w-3xl mx-auto space-y-6">
  <!-- Day navigation controls -->
  <div class="flex items-center justify-center gap-4">
    <button
      on:click={() => dayOffset -= 1}
      class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
    >
      ← Previous Day
    </button>
    <div class="text-center">
      <p class="text-lg font-semibold text-[rgb(var(--text-primary))]">Day {currentDay}</p>
      <p class="text-sm text-[rgb(var(--text-secondary))]">
        {dayOffset === 0 ? 'Today' : dayOffset > 0 ? `${dayOffset} days ahead` : `${Math.abs(dayOffset)} days behind`}
      </p>
    </div>
    <button
      on:click={() => dayOffset += 1}
      class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
    >
      Next Day →
    </button>
  </div>

  <p class="text-center text-[rgb(var(--text-secondary))]">
 If the group started today, each person would read about {readingTime.min}-{readingTime.max} minutes per day. <br />
 ({readingTime.perPerson} Kathismata per person)
  </p>

  {#if beforeStart}
    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
      <p class="text-lg font-medium text-blue-800 mb-2">Reading Schedule Starts Soon</p>
      <p class="text-blue-700">
        Estimated reading time per participant: <b>{readingTime.min}-{readingTime.max} minutes</b> per day ({readingTime.perPerson} Kathismata per person)
        <br />
        <small class="text-blue-600">Based on {readingTime.perPerson} Kathismata per person (5-8 minutes each)</small>
      </p>
    </div>
  {:else}
    {@const currentUserIdx = getCurrentUserIndex()}
    {@const currentUserAssignment = currentUserIdx >= 0 ? assignments[currentUserIdx] : null}
    {@const otherAssignments = currentUserIdx >= 0 ? assignments.filter((_, i) => i !== currentUserIdx) : assignments}
    
    <div class="grid gap-4 md:grid-cols-2">
      {#if currentUserAssignment}
        <!-- Current user card spanning 2 columns -->
        <div class="md:col-span-2 border-2 border-violet-600 rounded-2xl shadow-lg p-4 bg-[rgb(var(--bg-primary))]">
          <h3 class="text-lg font-semibold mb-2 text-[rgb(var(--text-primary))]">{currentUserAssignment.user} (You)</h3>
          <div class="space-y-3">
            {#each currentUserAssignment.kathismata as k}
              <div>
                <b class="text-[rgb(var(--text-primary))]">Kathisma {k.number}:</b>
                <ul class="list-none pl-4 mt-1 space-y-1">
                  {#each k.parts as part}
                    <li class="text-sm text-[rgb(var(--text-secondary))]">
                      {#if part.psalms.length === 1}
                        {#if 'verses' in part}
                          – Psalm {part.psalms[0]}:{part.verses}
                        {:else}
                          – Psalm {part.psalms[0]}
                        {/if}
                      {:else}
                        – Psalms {part.psalms.join(', ')}
                      {/if}
                    </li>
                  {/each}
                </ul>
              </div>
            {/each}
          </div>
        </div>
      {/if}
      
      {#each otherAssignments as assignment}
        <div class="border border-[rgb(var(--border-secondary))] rounded-2xl shadow-sm p-4 bg-[rgb(var(--bg-primary))]">
          <h3 class="text-lg font-semibold mb-2 text-[rgb(var(--text-primary))]">{assignment.user}</h3>
          <div class="space-y-3">
            {#each assignment.kathismata as k}
              <div>
                <b class="text-[rgb(var(--text-primary))]">Kathisma {k.number}:</b>
                <ul class="list-none pl-4 mt-1 space-y-1">
                  {#each k.parts as part}
                    <li class="text-sm text-[rgb(var(--text-secondary))]">
                      {#if part.psalms.length === 1}
                        {#if 'verses' in part}
                          – Psalm {part.psalms[0]}:{part.verses}
                        {:else}
                          – Psalm {part.psalms[0]}
                        {/if}
                      {:else}
                        – Psalms {part.psalms.join(', ')}
                      {/if}
                    </li>
                  {/each}
                </ul>
              </div>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
