<script lang="ts">
	let {
		firstName = $bindable(),
		lastName = $bindable(),
		showValidation = false,
		errors = {},
		required = true
	}: {
		firstName: string,
		lastName: string,
		showValidation?: boolean,
		errors?: { firstName?: boolean, lastName?: boolean },
		required?: boolean
	} = $props();
</script>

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
			{required}
			class="w-full px-4 py-2 border text-gray-800 border-[rgb(var(--border-primary))] rounded-md focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:border-[rgb(var(--primary-border))] outline-none transition-colors"
		/>
		{#if showValidation && errors?.firstName}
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
			{required}
			class="w-full px-4 py-2 text-gray-800 border border-[rgb(var(--border-primary))] rounded-md focus:ring-2 focus:ring-[rgb(var(--primary-ring))] focus:border-[rgb(var(--primary-border))] outline-none transition-colors"
		/>
		{#if showValidation && errors?.lastName}
			<p class="mt-1 text-sm text-[rgb(var(--error-text-light))]">Last name is required</p>
		{/if}
	</div>
</div>