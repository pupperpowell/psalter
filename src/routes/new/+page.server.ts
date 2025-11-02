import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { group, user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { generateShortcode } from '$lib/utils/shortcode';

export const load: PageServerLoad = async () => {
	// Any data needed for the page can be loaded here
	return {};
};

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const firstName = data.get('firstName')?.toString();
		const lastName = data.get('lastName')?.toString();
		const username = data.get('username')?.toString();
		const startDate = data.get('startDate')?.toString();
		const endDate = data.get('endDate')?.toString();
		const shortcode = data.get('shortcode')?.toString();

		// Validation
		if (!firstName) {
			return fail(400, { firstName, missing: true });
		}

		if (!lastName) {
			return fail(400, { lastName, missing: true });
		}

		if (!username) {
			return fail(400, { username, missing: true });
		}

		if (!startDate) {
			return fail(400, { startDate, missing: true });
		}

		if (!endDate) {
			return fail(400, { endDate, missing: true });
		}

		if (!shortcode) {
			return fail(400, { shortcode, missing: true });
		}

		// Check if username already exists
		const existingUser = await db.select().from(user).where(eq(user.username, username)).limit(1);
		if (existingUser.length > 0) {
			return fail(400, { username, exists: true });
		}

		// Validate date logic
		const start = new Date(startDate);
		const end = new Date(endDate);
		if (end <= start) {
			return fail(400, { endDate, invalid: true });
		}

		try {
			// Create the user first
			const newUser = await db.insert(user).values({
				username,
				firstName,
				lastName,
				password: 'temp-password', // This should be properly handled in a real app
			}).returning();

			// Create the group with the user as creator
			const newGroup = await db.insert(group).values({
				startDate,
				endDate,
				numberOfParticipants: 1, // Starting with the creator
				shortcode,
				creatorId: newUser[0].id
			}).returning();

			// Update the user to associate with the group
			await db.update(user).set({ groupId: newGroup[0].id }).where(eq(user.id, newUser[0].id));

			return {
				success: true,
				group: newGroup[0],
				user: { firstName, lastName, username }
			};
		} catch (error) {
			console.error('Error creating group:', error);
			return fail(500, { error: 'Failed to create group. Please try again.' });
		}
	}
};

