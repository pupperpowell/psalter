<script lang="ts">
	import { browser } from '$app/environment';

	let {
		username = $bindable(),
		showValidation = false,
		errors = {},
		required = true
	}: {
		username: string,
		showValidation?: boolean,
		errors?: { username?: boolean, exists?: boolean },
		required?: boolean
	} = $props();

	// Username validation state
	let usernameCheckInProgress = $state(false);
	let usernameExists = $state(false);
	let usernameCheckError = $state('');
	let usernameCheckTimeout: NodeJS.Timeout | null = null;

	// Check username availability whenever it changes (with debouncing) 	
	$effect(() => {
		// Clear any existing timeout
		if (usernameCheckTimeout) {
			clearTimeout(usernameCheckTimeout);
		}
		
		if (username && username.length > 0) {
			// Debounce the check - wait 500ms after user stops typing
			usernameCheckTimeout = setTimeout(() => {
				checkUsernameAvailability(username);
			}, 500);
		} else {
			usernameExists = false;
			usernameCheckError = '';
		}
		
		// Cleanup function
		return () => {
			if (usernameCheckTimeout) {
				clearTimeout(usernameCheckTimeout);
			}
		};
	});
	
	// Function to check username availability
	async function checkUsernameAvailability(usernameToCheck: string) {
		if (!usernameToCheck || usernameToCheck.length === 0) {
			usernameExists = false;
			usernameCheckError = '';
			return;
		}
		
		usernameCheckInProgress = true;
		usernameCheckError = '';
		
		try {
			const response = await fetch(`/api/check-username?username=${encodeURIComponent(usernameToCheck)}`);
			const data = await response.json();
			
			if (response.ok) {
				usernameExists = data.exists;
			} else {
				usernameCheckError = data.error || 'Failed to check username';
				usernameExists = false;
			}
		} catch (error) {
			console.error('Error checking username:', error);
			usernameCheckError = 'Network error checking username';
			usernameExists = false;
		} finally {
			usernameCheckInProgress = false;
		}
	}
</script>

<div class="mb-4">
	<label for="username" class="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-2">
		Username
	</label>
	<div class="relative">
		<input
			id="username"
			name="username"
			type="text"
			bind:value={username}
			placeholder="Choose a username"
			{required}
			class="w-full px-4 py-2 text-gray-800 pr-10 border rounded-md focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:border-[rgb(var(--primary-border))] outline-none transition-colors"
			class:border-[rgb(var(--border-primary))]={!username || (username && !usernameExists && !usernameCheckInProgress)}
			class:border-[rgb(var(--error-text-light))]={username && usernameExists}
			class:border-[rgb(var(--success-text-light))]={username && !usernameExists && !usernameCheckInProgress}
			class:border-[rgb(var(--warning-text-light))]={usernameCheckInProgress}
		/>
		{#if usernameCheckInProgress}
			<div class="absolute inset-y-0 right-0 flex items-center pr-3">
				<svg class="animate-spin h-5 w-5 text-[rgb(var(--warning-text-light))]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
					<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
					<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
				</svg>
			</div>
		{:else if username && !usernameExists}
			<div class="absolute inset-y-0 right-0 flex items-center pr-3">
				<svg class="h-5 w-5 text-[rgb(var(--success-text-light))]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
					<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
				</svg>
			</div>
		{:else if username && usernameExists}
			<div class="absolute inset-y-0 right-0 flex items-center pr-3">
				<svg class="h-5 w-5 text-[rgb(var(--error-text-light))]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
					<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
				</svg>
			</div>
		{/if}
	</div>
	{#if showValidation && errors?.username}
		<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">Username is required</p>
	{:else if showValidation && errors?.exists}
		<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">Username already exists</p>
	{:else if usernameCheckError}
		<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">{usernameCheckError}</p>
	{:else if username && usernameCheckInProgress}
		<p class="mt-1 text-sm text-[rgb(var(--warning-text-light))]">Checking availability...</p>
	{:else if username && usernameExists}
		<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">Username already exists</p>
	{:else if username && !usernameExists}
		<p class="mt-1 text-sm text-[rgb(var(--success-text-light))]">Username is available</p>
	{/if}
</div>