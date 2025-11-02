<script lang="ts">
  import { browser } from "$app/environment";
  import { goto } from "$app/navigation";

  function handleStartGroup() {
    if (browser) {
      const savedUsername = localStorage.getItem("psalter_username");
      const savedShortcode = localStorage.getItem("psalter_shortcode");
      if (savedUsername && savedShortcode) {
        goto(`/${savedShortcode}`);
      } else {
        goto("/new");
      }
    }
  }

  async function handleGoToExistingGroup() {
    if (browser) {
      const savedUsername = localStorage.getItem("psalter_username");
      const savedShortcode = localStorage.getItem("psalter_shortcode");
      if (savedUsername && savedShortcode) {
        goto(`/${savedShortcode}`);
      } else {
        const username = prompt("Please enter your username:");
        if (username) {
          localStorage.setItem("psalter_username", username);
          
          try {
            const response = await fetch(`/api/get-user-group?username=${encodeURIComponent(username)}`);
            const data = await response.json();
            
            if (response.ok && data.group) {
              localStorage.setItem("psalter_shortcode", data.group.shortcode);
              goto(`/${data.group.shortcode}`);
            } else {
              alert(data.error || 'Failed to find your group. Please check your username.');
            }
          } catch (error) {
            console.error('Error fetching user group:', error);
            alert('An error occurred while trying to find your group.');
          }
        }
      }
    }
  }

  async function handleCreateDebugGroup() {
    try {
      const response = await fetch('/api/debug/create-group', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        alert(`Debug group created with shortcode: ${data.shortcode}`);
        goto(`/${data.shortcode}`);
      } else {
        alert(data.error || 'Failed to create debug group');
      }
    } catch (error) {
      console.error('Error creating debug group:', error);
      alert('An error occurred while creating the debug group');
    }
  }
</script>

<main class="min-h-screen bg-[rgb(var(--bg-secondary))]">

  <section class="flex items-center justify-center min-h-[60vh]">
    <div class="max-w-4xl mx-auto p-8">
    <!-- Dictionary Definition Header -->
      <div class="border border-[rgb(var(--border-secondary))]">
        <div class="text-center">
          <h1 class="text-4xl pt-6 font-bold text-[rgb(var(--text-primary))] uppercase m-4">
            Psaltes
          </h1>
          <p class="text-xl pb-4 text-[rgb(var(--text-secondary))]">
            <span class="uppercase">ψάλtes</span>, Plural of ψάλτης, chanter
          </p>
        </div>

        <div class="bg-[rgb(var(--bg-secondary))] rounded-lg px-24 pb-8">
          <p class="text-gray-300 leading-relaxed text-center text-lg">
            A cantor, also called a chanter (in Greek, ψάλτης, psaltis; in
            Slavonic, Пѣвецъ, pievets), is a lay person in minor orders who
            chants responses and hymns in the services of the church.
          </p>
        </div>
      </div>
      <div class="text-center mt-8">
		<div class="bg-[rgb(var(--bg-secondary))] py-8 px-24 border border-[rgb(var(--border-secondary))]">
          <p class="text-[rgb(var(--text-primary))] leading-relaxed text-xl">
            This website helps organize group readings of
            the Psalms, for example, during fasting seasons like Lent or the Nativity Fast.
            The app automatically divides the Psalms among everyone in the group
            so that together, you complete the entire Book of Psalms each day.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- Call to Action Section -->

    <div class="max-w-4xl mx-auto text-center">
      <div class="inline-flex flex-col sm:flex-row gap-4">
        <button
          onclick={handleStartGroup}
          class="inline-block bg-violet-900 text-white text-2xl font-bold py-6 px-12 rounded-sm hover:bg-violet-800 focus:outline-none focus:ring-4 focus:ring-[rgb(var(--primary-ring))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-all transform hover:scale-101 shadow-lg"
        >
          Start a group
        </button>
        <button
          onclick={handleGoToExistingGroup}
          class="inline-block text-gray-300 text-xl font-bold py-6 px-8 rounded-sm focus:outline-none transition-all transform hover:scale-101"
        >
          or go to your existing group
        </button>
      </div>
      
      <!-- Debug Section -->
      <div class="mt-8">
        <button
          onclick={handleCreateDebugGroup}
          class="inline-block bg-red-600 text-white text-lg font-bold py-3 px-6 rounded-sm hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-300 focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-all transform hover:scale-101"
        >
          Create Debug Group (5 random people)
        </button>
      </div>
    </div>
</main>
