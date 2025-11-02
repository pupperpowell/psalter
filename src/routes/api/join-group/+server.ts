import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { user, group } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { firstName, lastName, username, shortcode } = await request.json();

		// Validate required fields
		if (!firstName || !lastName || !username || !shortcode) {
			return json({ error: 'All fields are required' }, { status: 400 });
		}

		// Find the group by shortcode
		const groupData = await db
			.select({ id: group.id, numberOfParticipants: group.numberOfParticipants })
			.from(group)
			.where(eq(group.shortcode, shortcode))
			.limit(1);

		if (groupData.length === 0) {
			return json({ error: 'Group not found' }, { status: 404 });
		}

		// Check if username already exists
		const existingUser = await db
			.select({ id: user.id })
			.from(user)
			.where(eq(user.username, username))
			.limit(1);

		if (existingUser.length > 0) {
			return json({ error: 'Username already exists' }, { status: 400 });
		}

		// Check if user is already a member of this group (by checking if any user with same name is already in the group)
		const existingMember = await db
			.select({ id: user.id })
			.from(user)
			.where(and(
				eq(user.groupId, groupData[0].id),
				eq(user.firstName, firstName),
				eq(user.lastName, lastName)
			))
			.limit(1);

		if (existingMember.length > 0) {
			return json({ error: 'You are already a member of this group' }, { status: 400 });
		}

		// Create the new user
		const newUser = await db.insert(user).values({
			username,
			firstName,
			lastName,
			password: 'temp-password', // This should be properly handled in a real app
			groupId: groupData[0].id
		}).returning();

		// Update the group's participant count
		const newParticipantCount = await db
			.select({ count: user.id })
			.from(user)
			.where(eq(user.groupId, groupData[0].id));

		await db
			.update(group)
			.set({ numberOfParticipants: newParticipantCount.length })
			.where(eq(group.id, groupData[0].id));

		// Type assertion to handle the return type
		const userArray = newUser as any[];

		return json({
			success: true,
			user: {
				id: userArray[0].id,
				username: userArray[0].username,
				firstName: userArray[0].firstName,
				lastName: userArray[0].lastName
			}
		});
	} catch (err) {
		console.error('Error joining group:', err);
		if (err instanceof Error) {
			return json({ error: err.message }, { status: 500 });
		}
		return json({ error: 'An unknown error occurred' }, { status: 500 });
	}
};