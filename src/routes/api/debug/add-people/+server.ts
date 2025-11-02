import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { addMorePeopleToGroup } from '$lib/server/debug';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { shortcode } = await request.json();

		if (!shortcode) {
			return json({ success: false, error: 'Shortcode is required' }, { status: 400 });
		}

		const success = await addMorePeopleToGroup(shortcode);

		if (success) {
			return json({ success: true, message: 'Added 5 more people to the group' });
		} else {
			return json({ success: false, error: 'Group not found' }, { status: 404 });
		}
	} catch (error) {
		console.error('Error adding people to group:', error);
		return json({ success: false, error: 'Failed to add people to group' }, { status: 500 });
	}
};