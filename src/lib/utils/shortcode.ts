// Lists of nouns and adjectives for shortcode generation
const nouns = [
	'river', 'mountain', 'forest', 'ocean', 'desert', 'meadow', 'valley', 'canyon',
	'stream', 'lake', 'hill', 'plain', 'island', 'peninsula', 'glacier', 'waterfall',
	'garden', 'park', 'trail', 'path', 'bridge', 'tower', 'castle', 'cottage',
	'sun', 'moon', 'star', 'cloud', 'rain', 'snow', 'wind', 'storm',
	'eagle', 'wolf', 'bear', 'deer', 'fox', 'hawk', 'owl', 'salmon',
	'pine', 'oak', 'maple', 'cedar', 'willow', 'birch', 'rose', 'lily',
	'crystal', 'stone', 'rock', 'diamond', 'emerald', 'silver', 'gold', 'bronze',
	'dawn', 'dusk', 'twilight', 'midnight', 'sunrise', 'sunset', 'horizon', 'sky',
	'morning',
	'mbc',
	'staff',
	'community',
	'night',
	'break',
	'service',
	'prayer',
	'daylight',
	'orthros',
	'vespers',
	'paraklesis',
	'compline',
	'liturgy',
	'lifeguard',
	'clergy',
	'sermon',
	'session',
	'bishop',
	'saint',
	'frappe',
	'pentozali',
	'halftime',
	'vigil',
	'panagia',
	'chanting',
	'olympics',
	'campfire',
	'porch',
	'bible',
	'mountain',
	'bouzouki',
	'deacon',
	'staff',
	'seminarian',
	'cabin',
	'icon',
	'monastery',
	'masterpiece',
	'camper',
	'hospitality',
	'devotional',
	'soundingboard',
	'faith',
	'iconography',
	'priest',
	'ikariotiko',
	'kalamatiano',
	'zebekiko',
];

const adjectives = [
	'brave', 'calm', 'bright', 'bold', 'gentle', 'wild', 'free', 'strong',
	'wise', 'kind', 'pure', 'true', 'deep', 'high', 'clear', 'soft',
	'swift', 'steady', 'quiet', 'peaceful', 'joyful', 'graceful', 'noble', 'humble',
	'ancient', 'sacred', 'holy', 'blessed', 'divine', 'eternal', 'infinite', 'cosmic',
	'mystic', 'hidden', 'secret', 'silent', 'still', 'serene', 'tranquil', 'placid',
	'golden', 'silver', 'crystal', 'radiant', 'shining', 'glowing', 'sparkling', 'luminous',
	'majestic', 'grand', 'mighty', 'powerful', 'magnificent', 'splendid', 'glorious', 'sublime',
	'humble', 'simple', 'modest', 'plain', 'natural', 'organic', 'wholesome', 'pure', 'byzantine',
	'athonite',
	'tooky',
	'christian',
	'holy',
	'jovial',
	'prayerful',
	'devout',
	'peaceful',
	'spiritual',
	'happy',
	'wonderful',
	'mystical',
	'sunny',
	'bostonian',
	'agios',
	'special',
	'welcoming',
	'supportive',
	'loving',
	'inclusive',
	'transformative',
	'blessed',
	'forgiving',
	'hydrated',
	'inspirational',
	'quirky',
	'beloved',
	"quirky",
	"jazzy",
	"whimsical",
	"bubbly",
	"lively",
	"peppy",
	"cheery",
	"sprightly",
	"gleeful",
	"jolly",
	"merry",
	"frolicsome",
	"playful",
	"breezy",
	"jaunty",
	"chirpy",
	"jocular",
	"sassy",
	"zippy",
	"vivacious",
	"bouncy",
	"funky",
	"kooky",
	"nifty",
	"zesty",
	"gleaming",
	"sparkling",
	"radiant",
	"glitzy",
	"flashy",
	"vibrant",
	"effervescent",
	"dynamic",
	"swanky",
	"giddy",
	"thrilling",
	"exuberant",
	"elated",
	"buoyant",
	"amusing",
	"comical",
	"hilarious",
	"delightful",
	"entertaining",
	"enchanting",
	"fabulous",
	"marvelous",
	"splendid",
	"magnificent",
	"stunning",
	"dazzling",
	"mesmerizing",
	"captivating",
	"enlivening",
	"animated",
	"brisk",
	"vigorous",
	"electric",
	"high-spirited",
	"lighthearted",
	"blissful",
	"eager",
	"jubilant",
	"rejoicing",
	"rhapsodic",
	"sunny",
	"chipper",
	"upbeat",
	"snappy",
	"high-flying",
	"radiant",
	"beaming",
	"uplifting",
	"rousing",
	"ecstatic",
	"blissful",
	"thrilling",
	"euphoric",
	"enlivened",
	"enraptured",
	"heartwarming",
	"glowing",
	"energetic",
	"pumped",
	"juiced",
	"raring",
	"enthusiastic",
	"excited",
	"vivid",
];

/**
 * Generates a shortcode by combining a random noun, adjective, and 4-digit number
 * @returns A string in the format "adjective-noun-####"
 */
export function generateShortcode(): string {
	// Get random indices
	const nounIndex = Math.floor(Math.random() * nouns.length);
	const adjectiveIndex = Math.floor(Math.random() * adjectives.length);

	// Get random words
	const noun = nouns[nounIndex];
	const adjective = adjectives[adjectiveIndex];

	// Generate random 4-digit number (1000-9999)
	const randomNumber = Math.floor(Math.random() * 9000) + 1000;

	// Combine into shortcode format
	return `${adjective}-${noun}-${randomNumber}`;
}

/**
 * Generates a shortcode with a specific noun
 * @param noun The noun to use in the shortcode
 * @returns A string in the format "adjective-noun-####"
 */
export function generateShortcodeWithNoun(noun: string): string {
	const adjectiveIndex = Math.floor(Math.random() * adjectives.length);
	const adjective = adjectives[adjectiveIndex];
	const randomNumber = Math.floor(Math.random() * 9000) + 1000;

	return `${adjective}-${noun}-${randomNumber}`;
}

/**
 * Generates a shortcode with a specific adjective
 * @param adjective The adjective to use in the shortcode
 * @returns A string in the format "adjective-noun-####"
 */
export function generateShortcodeWithAdjective(adjective: string): string {
	const nounIndex = Math.floor(Math.random() * nouns.length);
	const noun = nouns[nounIndex];
	const randomNumber = Math.floor(Math.random() * 9000) + 1000;

	return `${adjective}-${noun}-${randomNumber}`;
}

// Export the word arrays in case they're needed elsewhere
export { nouns, adjectives };