import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { user, group } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const username = url.searchParams.get('username');

	if (!username) {
		return json({ error: 'Username parameter is required' }, { status: 400 });
	}

	try {
		const userWithGroup = await db
			.select({
				user: user,
				group: group
			})
			.from(user)
			.leftJoin(group, eq(user.groupId, group.id))
			.where(eq(user.username, username))
			.limit(1);

		if (userWithGroup.length === 0) {
			return json({ error: 'User not found' }, { status: 404 });
		}

		const { user: userData, group: groupData } = userWithGroup[0];

		if (!groupData) {
			return json({ error: 'User is not part of any group' }, { status: 404 });
		}

		return json({
			user: userData,
			group: groupData
		});
	} catch (error) {
		console.error('Error getting user group:', error);
		return json({ error: 'Failed to get user group' }, { status: 500 });
	}
};