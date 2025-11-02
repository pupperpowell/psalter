export interface KathismaPart {
	part: 'i' | 'ii' | 'iii';
	psalms: number[];
	verses?: string; // Only present for Psalm 118 which is split into parts
}

export interface Kathisma {
	number: number;
	parts: KathismaPart[];
}

export interface KathismataData {
	kathismata: Kathisma[];
}