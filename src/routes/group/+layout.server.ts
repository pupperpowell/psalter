import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { db } from '$lib/server/db';
import { user, group } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: LayoutServerLoad = async ({ url, cookies }) => {
	// Check if this is the base /group route (no shortcode)
	if (url.pathname === '/group') {
		throw redirect(302, '/');
	}

	return {};
};