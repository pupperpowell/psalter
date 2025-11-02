<script lang="ts">
  import { browser } from "$app/environment";
  import { goto } from "$app/navigation";
  import JoinGroup from "./JoinGroup.svelte";
  import Progress from "./progress.svelte";

  let { data }: { data: any } = $props();

  // Create reactive state for users
  let users = $state(data.users || []);

  // Get current user from localStorage
  let currentUsername = $state("");

  // State for collapsible group details
  let isGroupDetailsCollapsed = $state(true);

  // State for collapsible participants list
  let isParticipantsCollapsed = $state(false);

  $effect(() => {
    if (browser) {
      currentUsername = localStorage.getItem("psalter_username") || "";
    }
  });

  // Helper function to format date with ordinal suffix
  function formatDateWithOrdinal(dateString: string): string {
    if (!dateString) return "";

    const date = new Date(dateString);
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    // Add ordinal suffix to day
    let suffix = "th";
    if (day === 1 || day === 21 || day === 31) suffix = "st";
    else if (day === 2 || day === 22) suffix = "nd";
    else if (day === 3 || day === 23) suffix = "rd";

    return `${month} ${day}${suffix}, ${year}`;
  }

  // Computed formatted dates
  let formattedStartDate = $derived(
    formatDateWithOrdinal(data.group.startDate)
  );
  let formattedEndDate = $derived(formatDateWithOrdinal(data.group.endDate));

  // Check if current user is a member of this group
  let isCurrentUserMember = $derived(
    currentUsername &&
      users.some((user: any) => user.username === currentUsername)
  );

  // Function to leave the group
  async function leaveGroup() {
    if (!browser || !currentUsername) return;

    try {
      const response = await fetch("/api/leave-group", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: currentUsername,
          shortcode: data.group.shortcode,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Failed to leave group:", errorData.error);
        return;
      }

      // Clear local storage and redirect
      localStorage.removeItem("psalter_username");
      localStorage.removeItem("psalter_shortcode");
      goto("/");
    } catch (error) {
      console.error("Error leaving group:", error);
    }
  }

  // Handle successful join
  function handleJoinSuccess(newUser: any) {
    // Add the new user to the reactive users array
    users = [...users, newUser];

    // Update current username
    currentUsername = newUser.username;

    // Also update the participant count
    data.group.numberOfParticipants = users.length;
  }

  // Function to add 5 more random people to the group
  async function addMorePeople() {
    try {
      const response = await fetch("/api/debug/add-people", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shortcode: data.group.shortcode,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Refresh the page to show the new participants
        window.location.reload();
      } else {
        alert(result.error || "Failed to add more people to the group");
      }
    } catch (error) {
      console.error("Error adding people to group:", error);
      alert("An error occurred while adding people to the group");
    }
  }
</script>

<div
  class="max-w-4xl mx-auto bg-[rgb(var(--bg-secondary))] rounded-lg shadow-lg p-8"
>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-bold text-[rgb(var(--text-primary))]">
        {data.group.creatorFirstName || "Someone"}'s Group
      </h1>
      {#if isCurrentUserMember}
        <button
          onclick={leaveGroup}
          class="px-4 py-2 bg-[rgb(var(--error-bg))] text-[rgb(var(--error-text))] font-medium rounded-md hover:bg-[rgb(var(--error-border))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--error-border))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-colors"
        >
          Leave Group
        </button>
      {/if}
    </div>

    <!-- Progress -->
    <Progress startDate={data.group.startDate} endDate={data.group.endDate} />

    <!-- Group Details -->
    <div class="bg-[rgb(var(--bg-tertiary))] rounded-lg p-6 space-y-4">
      <div class="flex justify-between items-end">
        <div class="flex items-end space-x-4">
          <h1 class="text-3xl font-bold text-[rgb(var(--text-primary))]">
            {data.group.creatorFirstName || "Someone"}'s Group
          </h1>
          {#if isGroupDetailsCollapsed}
            <span class="text-sm mb-1 text-[rgb(var(--text-secondary))]">
              {users.length}
              {users.length === 1 ? "person" : "people"} • {formattedStartDate} to
              {formattedEndDate}
            </span>
          {/if}
        </div>
        <div class="flex items-end space-x-2">
          {#if isGroupDetailsCollapsed}
            <button
              onclick={() => {
                if (browser) {
                  navigator.clipboard.writeText(
                    `https://psaltes.orthodox.cafe/${data.group.shortcode}`
                  );
                }
              }}
              class="text-[rgb(var(--primary-bg))] hover:text-[rgb(var(--primary-bg-hover))] font-medium text-sm"
            >
              Copy link
            </button>
          {/if}
          <button
            onclick={() => (isGroupDetailsCollapsed = !isGroupDetailsCollapsed)}
            class="px-3 py-1 text-sm bg-[rgb(var(--bg-tertiary))] text-[rgb(var(--text-secondary))] font-medium rounded-md hover:bg-[rgb(var(--border-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-colors"
          >
            {isGroupDetailsCollapsed ? "Expand" : "Collapse"}
          </button>
        </div>
      </div>

      {#if !isGroupDetailsCollapsed}
        <div class="grid grid-cols-1 gap-4">
          <div
            class="flex justify-between items-center py-2 border-b border-[rgb(var(--border-primary))]"
          >
            <span class="text-sm font-medium text-[rgb(var(--text-secondary))]"
              >Group Code:</span
            >
          </div>

          <div class="flex items-center space-x-2">
            <code
              class="flex-1 text-[rgb(var(--text-primary))] bg-[rgb(var(--bg-primary))] px-4 py-2 rounded-md border border-[rgb(var(--border-primary))] font-mono text-sm"
            >
              https://psaltes.orthodox.cafe/{data.group.shortcode}
            </code>
            <button
              onclick={() => {
                if (browser) {
                  navigator.clipboard.writeText(
                    `https://psaltes.orthodox.cafe/${data.group.shortcode}`
                  );
                }
              }}
              class="px-4 py-2 bg-[rgb(var(--primary-bg))] text-white font-medium rounded-md hover:bg-[rgb(var(--primary-bg-hover))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-colors"
            >
              Copy link
            </button>
          </div>

          <div
            class="flex justify-between items-center py-2 border-b border-[rgb(var(--border-primary))]"
          >
            <span class="text-sm font-medium text-[rgb(var(--text-secondary))]"
              >Participants:</span
            >
            <span class="text-sm text-[rgb(var(--text-primary))]">
              {users.length}
              {users.length === 1 ? "person" : "people"}
            </span>
          </div>

          <div
            class="flex justify-between items-center py-2 border-b border-[rgb(var(--border-primary))]"
          >
            <span class="text-sm font-medium text-[rgb(var(--text-secondary))]"
              >Start Date:</span
            >
            <span class="text-sm text-[rgb(var(--text-primary))]">
              The evening of {formattedStartDate}
            </span>
          </div>

          <div class="flex justify-between items-center py-2">
            <span class="text-sm font-medium text-[rgb(var(--text-secondary))]"
              >End Date:</span
            >
            <span class="text-sm text-[rgb(var(--text-primary))]">
              The evening of {formattedEndDate}
            </span>
          </div>
        </div>
      {/if}
    </div>

    <!-- Participants -->
    <!-- <div class="bg-[rgb(var(--bg-tertiary))] rounded-lg p-6">
      <div class="flex justify-between items-center mb-4">
        <div class="flex items-center space-x-4">
          <h2 class="text-xl font-semibold text-[rgb(var(--text-primary))]">Participants</h2>
          {#if isParticipantsCollapsed}
            <span class="text-sm text-[rgb(var(--text-secondary))]">
              {users.length} {users.length === 1 ? "person" : "people"}
            </span>
          {/if}
        </div>
        <button
          onclick={() => isParticipantsCollapsed = !isParticipantsCollapsed}
          class="px-3 py-1 text-sm bg-[rgb(var(--bg-tertiary))] text-[rgb(var(--text-secondary))] font-medium rounded-md hover:bg-[rgb(var(--border-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-colors"
        >
          {isParticipantsCollapsed ? 'Expand' : 'Collapse'}
        </button>
      </div>

      {#if !isParticipantsCollapsed}
        {#if users.length > 0}
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {#each users as user}
              <div class="bg-[rgb(var(--bg-secondary))] p-3 rounded-md border border-[rgb(var(--border-primary))]">
                <span class="text-sm font-medium text-[rgb(var(--text-primary))]">
                  {user.firstName}
                  {user.lastName}
                  {#if user.username === currentUsername}
                    <span
                      class="ml-2 text-xs bg-[rgb(var(--primary-bg))] text-white px-2 py-1 rounded"
                      >You</span
                    >
                  {/if}
                </span>
              </div>
            {/each}
          </div>
        {:else}
          <p class="text-[rgb(var(--text-secondary))] text-sm">No participants found.</p>
        {/if}
      {/if}
    </div> -->

    <!-- Debug Section -->
    <!-- <div class="bg-[rgb(var(--bg-tertiary))] rounded-lg p-6">
      <h2 class="text-xl font-semibold text-[rgb(var(--text-primary))] mb-4">Debug Options</h2>
      <button
        onclick={addMorePeople}
        class="px-4 py-2 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-colors"
      >
        Add 5 More Random People
      </button>
    </div> -->

    <!-- Join Group Section -->
    {#if !isCurrentUserMember}
      <JoinGroup
        shortcode={data.group.shortcode}
        onJoinSuccess={handleJoinSuccess}
      />
    {/if}
  </div>
</div>
