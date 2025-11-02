<script lang="ts">
	import { browser } from '$app/environment';
	import NameFields from './NameFields.svelte';
	import UsernameField from './UsernameField.svelte';

	let { shortcode, onJoinSuccess }: { shortcode: string, onJoinSuccess: (user: any) => void } = $props();

	// Form visibility state
	let showForm = $state(false);
	
	// Form state
	let firstName = $state('');
	let lastName = $state('');
	let username = $state('');
	
	// Validation state
	let showValidation = $state(false);
	let errors = $state({
		firstName: false,
		lastName: false,
		username: false
	});
	
	// Submission state
	let isSubmitting = $state(false);
	let submitError = $state('');
	let submitSuccess = $state(false);

	// Toggle form visibility
	function toggleForm() {
		showForm = !showForm;
		if (!showForm) {
			// Reset form when hiding
			firstName = '';
			lastName = '';
			username = '';
			showValidation = false;
			errors = { firstName: false, lastName: false, username: false };
			submitError = '';
			submitSuccess = false;
		}
	}

	// Validate form
	function validateForm(): boolean {
		const newErrors = {
			firstName: !firstName.trim(),
			lastName: !lastName.trim(),
			username: !username.trim()
		};
		
		errors = newErrors;
		showValidation = true;
		
		return !newErrors.firstName && !newErrors.lastName && !newErrors.username;
	}

	// Handle form submission
	async function handleSubmit() {
		if (!validateForm()) {
			return;
		}

		isSubmitting = true;
		submitError = '';

		try {
			const response = await fetch('/api/join-group', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					firstName,
					lastName,
					username,
					shortcode
				})
			});

			const data = await response.json();

			if (!response.ok) {
				submitError = data.error || 'Failed to join group';
				return;
			}

			// Success!
			submitSuccess = true;
			
			// Store user info in localStorage
			if (browser) {
				localStorage.setItem('psalter_username', username);
				localStorage.setItem('psalter_shortcode', shortcode);
			}

			// Notify parent component
			onJoinSuccess(data.user);

			// Hide form after a short delay
			setTimeout(() => {
				showForm = false;
				submitSuccess = false;
			}, 1500);

		} catch (error) {
			console.error('Error joining group:', error);
			submitError = 'Network error. Please try again.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<div class="mt-6">
	{#if !showForm}
		<button
			onclick={toggleForm}
			class="w-full bg-green-600 text-white font-semibold py-3 px-6 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
		>
			Join this group
		</button>
	{:else}
		<div class="bg-gray-50 rounded-lg p-6 border border-gray-200">
			<h3 class="text-lg font-semibold text-gray-800 mb-4">Join this group</h3>
			
			{#if submitSuccess}
				<div class="bg-green-50 border border-green-200 rounded-md p-4 mb-4">
					<p class="text-green-800 font-medium">Successfully joined the group!</p>
				</div>
			{:else if submitError}
				<div class="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
					<p class="text-red-800">{submitError}</p>
				</div>
			{/if}
			
			<div class="space-y-4">
				<NameFields 
					bind:firstName 
					bind:lastName 
					{showValidation} 
					errors={errors} 
				/>
				
				<UsernameField 
					bind:username 
					{showValidation} 
					errors={errors} 
				/>
				
				<div class="flex space-x-3">
					<button
						onclick={handleSubmit}
						disabled={isSubmitting}
						class="flex-1 bg-green-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{#if isSubmitting}
							Joining...
						{:else}
							Join Group
						{/if}
					</button>
					
					<button
						onclick={toggleForm}
						disabled={isSubmitting}
						class="flex-1 bg-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
					>
						Cancel
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>