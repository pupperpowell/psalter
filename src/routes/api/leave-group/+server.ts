import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { user, group } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { username, shortcode } = await request.json();

		if (!username || !shortcode) {
			throw error(400, 'Username and shortcode are required');
		}

		// Find the group by shortcode
		const groupData = await db
			.select({ id: group.id })
			.from(group)
			.where(eq(group.shortcode, shortcode))
			.limit(1);

		if (groupData.length === 0) {
			throw error(404, 'Group not found');
		}

		// Find the user and verify they're in this group
		const userData = await db
			.select({ id: user.id, groupId: user.groupId })
			.from(user)
			.where(and(eq(user.username, username), eq(user.groupId, groupData[0].id)))
			.limit(1);

		if (userData.length === 0) {
			throw error(404, 'User not found in this group');
		}

		// Remove the user from the group by setting groupId to null
		await db
			.update(user)
			.set({ groupId: null })
			.where(eq(user.id, userData[0].id));

		// Update the group's participant count
		const newParticipantCount = await db
			.select({ count: user.id })
			.from(user)
			.where(eq(user.groupId, groupData[0].id));

		await db
			.update(group)
			.set({ numberOfParticipants: newParticipantCount.length })
			.where(eq(group.id, groupData[0].id));

		return json({ success: true });
	} catch (err) {
		if (err instanceof Error) {
			return json({ error: err.message }, { status: 500 });
		}
		return json({ error: 'An unknown error occurred' }, { status: 500 });
	}
};