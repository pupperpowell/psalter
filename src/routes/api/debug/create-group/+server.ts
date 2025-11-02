import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDebugGroup } from '$lib/server/debug';

export const POST: RequestHandler = async () => {
	try {
		const shortcode = await createDebugGroup();
		return json({ success: true, shortcode });
	} catch (error) {
		console.error('Error creating debug group:', error);
		return json({ success: false, error: 'Failed to create debug group' }, { status: 500 });
	}
};