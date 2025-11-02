import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { user, group } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ cookies }) => {
	// This route should not be accessed directly
	// It's used as a redirect target when we have a username but no shortcode
	throw redirect(302, '/');
};