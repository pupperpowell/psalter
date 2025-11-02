<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { browser } from '$app/environment';
	import { generateShortcode } from '$lib';

	let { data, form }: { data: any, form: any } = $props();

	// Check for existing username and shortcode on component mount
	$effect(() => {
		if (browser) {
			const savedUsername = localStorage.getItem('psalter_username');
			const savedShortcode = localStorage.getItem('psalter_shortcode');
			if (savedUsername && savedShortcode) {
				goto(`/${savedShortcode}`);
			}
		}
	});

	// Form state using Svelte 5 runes for real-time preview
	let firstName = $state('');
	let lastName = $state('');
	let username = $state('');
	let startDate = $state('');
	let endDate = $state('');
	
	// Username validation state
	let usernameCheckInProgress = $state(false);
	let usernameExists = $state(false);
	let usernameCheckError = $state('');
	let usernameCheckTimeout: NodeJS.Timeout | null = null;

	// Initialize form state from form data if available (after validation errors)
	$effect(() => {
		if (form) {
			if (form.firstName) firstName = form.firstName;
			if (form.lastName) lastName = form.lastName;
			if (form.username) username = form.username;
			if (form.startDate) startDate = form.startDate;
			if (form.endDate) endDate = form.endDate;
		}
	});
	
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

	// Helper function to format date with ordinal suffix
	function formatDateWithOrdinal(dateString: string): string {
		if (!dateString) return '';
		
		const date = new Date(dateString);
		// Subtract one day
		date.setDate(date.getDate());
		
		const months = [
			'January', 'February', 'March', 'April', 'May', 'June',
			'July', 'August', 'September', 'October', 'November', 'December'
		];
		
		const day = date.getDate();
		const month = months[date.getMonth()];
		const year = date.getFullYear();
		
		// Add ordinal suffix to day
		let suffix = 'th';
		if (day === 1 || day === 21 || day === 31) suffix = 'st';
		else if (day === 2 || day === 22) suffix = 'nd';
		else if (day === 3 || day === 23) suffix = 'rd';
		
		return `${month} ${day}${suffix}, ${year}`;
	}

	// Helper function to get date string for preset options
	function getPresetDates(startMonth: number, startDay: number, endMonth: number, endDay: number) {
		const currentYear = new Date().getFullYear();
		const start = new Date(currentYear, startMonth - 1, startDay);
		const end = new Date(currentYear, endMonth - 1, endDay);
		const now = new Date();
		
		// If the end date has already passed this year, use next year
		if (end < now) {
			start.setFullYear(currentYear + 1);
			end.setFullYear(currentYear + 1);
		}
		
		return {
			start: start.toISOString().split('T')[0],
			end: end.toISOString().split('T')[0]
		};
	}

	// Set preset dates for Dormition (August 1-14)
	function setDormitionDates() {
		const dates = getPresetDates(8, 1, 8, 14);
		startDate = dates.start;
		endDate = dates.end;
	}

	// Set preset dates for Nativity (November 15-December 25)
	function setNativityDates() {
		const dates = getPresetDates(11, 15, 12, 25);
		startDate = dates.start;
		endDate = dates.end;
	}

	// Generate a shortcode for the group
	function generateGroupShortcode() {
		return generateShortcode();
	}

	// Computed value for the display name
	let displayName = $derived(
		form?.user?.firstName ||
		firstName ||
		'Someone'
	);

	// Computed formatted dates
	let formattedStartDate = $derived(formatDateWithOrdinal(startDate));
	let formattedEndDate = $derived(formatDateWithOrdinal(endDate));
	
	// Computed shortcode for preview
	let groupShortcode = $derived(generateGroupShortcode());
</script>

<div class="max-w-6xl mx-auto bg-[rgb(var(--bg-primary))] rounded-lg shadow-lg p-8">
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
		<!-- Left side: Input form -->
		<div class="space-y-6">
			<h2 class="text-2xl font-bold text-[rgb(var(--text-primary))] mb-6">Create Your Group</h2>
			
			<!-- Success message -->
			{#if form?.success}
				<div class="bg-[rgb(var(--success-bg))] border border-[rgb(var(--success-border))] rounded-md p-4 mb-6">
					<p class="text-[rgb(var(--success-text))] font-medium">Group created successfully!</p>
					<p class="text-[rgb(var(--success-text-light))] text-sm mt-1">
						Hey {form.user.firstName}! Your group ({groupShortcode}) was created successfully.
					</p>
				</div>
			{/if}
			
			<!-- Error messages -->
			{#if form?.error}
				<div class="bg-[rgb(var(--error-bg))] border border-[rgb(var(--error-border))] rounded-md p-4 mb-6">
					<p class="text-[rgb(var(--error-text))]">{form.error}</p>
				</div>
			{/if}
			
			<form
				method="POST"
				use:enhance={() => {
					return async ({ result, formElement }) => {
						if (result.type === 'success' && result.data?.success) {
							// Save username and shortcode to localStorage
							if (browser && result.data.user && typeof result.data.user === 'object' && 'username' in result.data.user) {
								localStorage.setItem('psalter_username', result.data.user.username as string);
							}
							if (result.data.group && typeof result.data.group === 'object' && 'shortcode' in result.data.group) {
								localStorage.setItem('psalter_shortcode', result.data.group.shortcode as string);
								const shortcode = result.data.group.shortcode as string;
								await goto(`/${shortcode}`);
							}
						}
						// Let the default form handling proceed
					};
				}}
			>
				<!-- Name fields -->
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
					<div>
						<label for="firstName" class="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-2">
							First Name
						</label>
						<input
							id="firstName"
							name="firstName"
							type="text"
							bind:value={firstName}
							placeholder="Enter first name"
							required
							class="w-full px-4 py-2 border text-gray-800 border-[rgb(var(--border-primary))] rounded-md focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:border-[rgb(var(--primary-border))] outline-none transition-colors"
						/>
						{#if form?.missing && form?.missing === true}
							<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">First name is required</p>
						{/if}
					</div>
					
					<div>
						<label for="lastName" class="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-2">
							Last Name
						</label>
						<input
							id="lastName"
							name="lastName"
							type="text"
							bind:value={lastName}
							placeholder="Enter last name"
							required
							class="w-full px-4 py-2 text-gray-800 border border-[rgb(var(--border-primary))] rounded-md focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:border-[rgb(var(--primary-border))] outline-none transition-colors"
						/>
						{#if form?.missing && form?.missing === true}
							<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">Last name is required</p>
						{/if}
					</div>
				</div>

				<!-- Username field -->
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
							required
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
					{#if form?.missing && form?.missing === true}
						<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">Username is required</p>
					{:else if form?.exists}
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

				<!-- Date fields -->
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div>
						<label for="startDate" class="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-2">
							Start Date
						</label>
						<input
							id="startDate"
							name="startDate"
							type="date"
							bind:value={startDate}
							required
							class="w-full px-4 py-2 text-gray-800 border border-[rgb(var(--border-primary))] rounded-md focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:border-[rgb(var(--primary-border))] outline-none transition-colors"
						/>
						{#if form?.missing && form?.missing === true}
							<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">Start date is required</p>
						{/if}
					</div>
					
					<div>
						<label for="endDate" class="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-2">
							End Date
						</label>
						<input
							id="endDate"
							name="endDate"
							type="date"
							bind:value={endDate}
							required
							class="w-full text-gray-800 px-4 py-2 border border-[rgb(var(--border-primary))] rounded-md focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:border-[rgb(var(--primary-border))] outline-none transition-colors"
						/>
						{#if form?.missing && form?.missing === true}
							<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">End date is required</p>
						{:else if form?.invalid}
							<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">End date must be after start date</p>
						{/if}
					</div>
				</div>

				<!-- Preset date options -->
				<div class="mt-4">
					<p class="text-sm font-medium text-[rgb(var(--text-secondary))] mb-3">Presets:</p>
					<div class="flex flex-wrap gap-3">
						<button
							type="button"
							onclick={setDormitionDates}
							class="px-4 py-2 bg-[rgb(var(--purple-bg))] text-[rgb(var(--purple-text))] focus:text-gray-100 font-medium rounded-md hover:bg-[rgb(var(--purple-border))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--purple-border))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-colors"
						>
							Dormition (August 1–14)
						</button>
						<button
							type="button"
							onclick={setNativityDates}
							class="px-4 py-2 bg-[rgb(var(--indigo-bg))] text-[rgb(var(--indigo-text))] focus:text-gray-100 font-medium rounded-md hover:bg-[rgb(var(--indigo-border))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--indigo-border))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-colors"
						>
							Nativity (November 15–December 25)
						</button>
					</div>
				</div>

				<!-- Hidden field for shortcode -->
				<input type="hidden" name="shortcode" value={groupShortcode} />
				
				<!-- Submit button -->
				<div class="mt-6">
					<button
						type="submit"
						class="w-full bg-[rgb(var(--primary-bg))] text-white font-semibold py-3 px-6 rounded-md hover:bg-[rgb(var(--primary-bg-hover))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--focus-offset))] transition-colors"
					>
						Create Group
					</button>
				</div>
			</form>
		</div>

		<!-- Right side: Preview -->
		<div class="lg:border-l lg:border-[rgb(var(--border-secondary))] lg:pl-8">
			<div class="sticky top-8">
				<h3 class="text-2xl font-bold text-[rgb(var(--text-primary))] mb-6">
					{displayName}'s Group
				</h3>
				
				<div class="bg-[rgb(var(--bg-secondary))] rounded-lg p-6 space-y-4">
					<div>
						<h4 class="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider mb-2">
							Group Details
						</h4>
						
						<div class="space-y-3">
							<div class="flex justify-between items-center py-2 border-b border-[rgb(var(--border-primary))]">
								<span class="text-sm font-medium text-[rgb(var(--text-secondary))]">Start Date:</span>
								<span class="text-sm text-[rgb(var(--text-primary))]">
									{formattedStartDate ? `The evening of ${formattedStartDate}` : 'Not selected'}
								</span>
							</div>
							
							<div class="flex justify-between items-center py-2 border-b border-[rgb(var(--border-primary))]">
								<span class="text-sm font-medium text-[rgb(var(--text-secondary))]">End Date:</span>
								<span class="text-sm text-[rgb(var(--text-primary))]">
									{formattedEndDate ? `The evening of ${formattedEndDate}` : 'Not selected'}
								</span>
							</div>
							
							<div class="flex justify-between items-center py-2 border-b border-[rgb(var(--border-primary))]">
								<span class="text-sm font-medium text-[rgb(var(--text-secondary))]">Group Code:</span>
								<span class="text-sm text-[rgb(var(--text-primary))] font-mono bg-[rgb(var(--bg-tertiary))] px-2 py-1 rounded">
									{groupShortcode}
								</span>
							</div>
							
							<!-- <div class="flex justify-between items-center py-2">
								<span class="text-sm font-medium text-[rgb(var(--text-secondary))]">Username:</span>
								<span class="text-sm text-[rgb(var(--text-primary))]">
									{username || 'Not set'}
								</span>
							</div> -->
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>