import type { Kathisma, KathismaPart } from '../types/kathismata';

export interface PsalmReading {
	number: number;
	verses?: string;
}

/**
 * Extracts unique psalms from kathismata assignments
 */
export function extractPsalmsFromKathismata(kathismata: Kathisma[]): PsalmReading[] {
	const psalmMap = new Map<number, string | undefined>();

	kathismata.forEach(kathisma => {
		kathisma.parts.forEach(part => {
			part.psalms.forEach(psalmNumber => {
				// If we haven't seen this psalm yet, add it
				if (!psalmMap.has(psalmNumber)) {
					// Check if this part has verse ranges
					const verses = 'verses' in part ? part.verses : undefined;
					psalmMap.set(psalmNumber, verses);
				}
			});
		});
	});

	// Convert map back to array and sort by psalm number
	return Array.from(psalmMap.entries())
		.map(([number, verses]) => ({ number, verses }))
		.sort((a, b) => a.number - b.number);
}

/**
 * Extracts psalms from a single kathisma
 */
export function extractPsalmsFromKathisma(kathisma: Kathisma): PsalmReading[] {
	const readings: PsalmReading[] = [];

	kathisma.parts.forEach(part => {
		part.psalms.forEach(psalmNumber => {
			const verses = 'verses' in part ? part.verses : undefined;
			readings.push({ number: psalmNumber, verses });
		});
	});

	return readings.sort((a, b) => a.number - b.number);
}