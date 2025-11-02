import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { group, user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ params }) => {
	const { shortcode } = params;

	// Find the group by shortcode with creator information
	const groupData = await db
		.select({
			id: group.id,
			startDate: group.startDate,
			endDate: group.endDate,
			numberOfParticipants: group.numberOfParticipants,
			shortcode: group.shortcode,
			creatorId: group.creatorId,
			creatorFirstName: user.firstName,
			creatorLastName: user.lastName
		})
		.from(group)
		.leftJoin(user, eq(group.creatorId, user.id))
		.where(eq(group.shortcode, shortcode))
		.limit(1);

	if (groupData.length === 0) {
		throw error(404, 'Group not found');
	}

	// Get all users in this group
	const users = await db
		.select({
			username: user.username,
			firstName: user.firstName,
			lastName: user.lastName
		})
		.from(user)
		.where(eq(user.groupId, groupData[0].id));

	return {
		group: groupData[0],
		users
	};
};