import { db } from '$lib/server/db';
import { group, user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { generateShortcode } from '$lib/utils/shortcode';

// Sample data for random people
const firstNames = ['John', 'Mary', 'David', 'Sarah', 'Michael', 'Emily', 'James', 'Jennifer', 'Robert', 'Lisa', 'William', 'Patricia', 'Richard', 'Linda', 'Joseph', 'Barbara', 'Thomas', 'Susan', 'Charles', 'Jessica'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

// Helper function to generate a random username
function generateRandomUsername(firstName: string, lastName: string): string {
	const randomNumber = Math.floor(Math.random() * 1000);
	return `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomNumber}`;
}

// Helper function to create a random person
export async function createRandomPerson(groupId: string) {
	const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
	const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
	const username = generateRandomUsername(firstName, lastName);

	// Check if username already exists and regenerate if needed
	const existingUser = await db.select().from(user).where(eq(user.username, username)).limit(1);
	if (existingUser.length > 0) {
		return createRandomPerson(groupId); // Recursive call with new data
	}

	const newUser = await db.insert(user).values({
		username,
		firstName,
		lastName,
		password: 'temp-password',
		groupId
	}).returning();

	return newUser[0];
}

// Debug function to create a group with 5 random people
export async function createDebugGroup(): Promise<string> {
	// Generate dates for the group
	const startDate = new Date();
	const endDate = new Date();
	endDate.setDate(startDate.getDate() + 30); // Group lasts for 30 days

	// Generate a unique shortcode
	let shortcode = generateShortcode();

	// Check if shortcode already exists and regenerate if needed
	const existingGroup = await db.select().from(group).where(eq(group.shortcode, shortcode)).limit(1);
	if (existingGroup.length > 0) {
		shortcode = generateShortcode();
	}

	// Create the first person who will be the creator
	const creatorUsername = generateRandomUsername(
		firstNames[Math.floor(Math.random() * firstNames.length)],
		lastNames[Math.floor(Math.random() * lastNames.length)]
	);

	const creator = await db.insert(user).values({
		username: creatorUsername,
		firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
		lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
		password: 'temp-password'
	}).returning();

	// Create the group with the creator
	const newGroup = await db.insert(group).values({
		startDate: startDate.toISOString().split('T')[0],
		endDate: endDate.toISOString().split('T')[0],
		numberOfParticipants: 1,
		shortcode,
		creatorId: creator[0].id
	}).returning();

	// Update the creator to associate with the group
	await db.update(user).set({ groupId: newGroup[0].id }).where(eq(user.id, creator[0].id));

	// Add 4 more random people to make it 5 total
	for (let i = 0; i < 4; i++) {
		await createRandomPerson(newGroup[0].id);
	}

	// Update the group participant count
	await db.update(group).set({ numberOfParticipants: 5 }).where(eq(group.id, newGroup[0].id));

	return shortcode;
}

// Debug function to add 5 more random people to an existing group
export async function addMorePeopleToGroup(shortcode: string): Promise<boolean> {
	// Find the group by shortcode
	const existingGroup = await db.select().from(group).where(eq(group.shortcode, shortcode)).limit(1);

	if (existingGroup.length === 0) {
		return false; // Group not found
	}

	const groupData = existingGroup[0];

	// Add 5 more random people
	for (let i = 0; i < 5; i++) {
		await createRandomPerson(groupData.id);
	}

	// Update the group participant count
	const currentCount = groupData.numberOfParticipants;
	await db.update(group).set({ numberOfParticipants: currentCount + 5 }).where(eq(group.id, groupData.id));

	return true;
}