// The dot of the "i" in "Curious?" is shared between the hero and the Dynamic Island.
// CuriousWord writes where the dot is (page coordinates, diameter, colour);
// the Island reads it, and sets `taken` while it is carrying the dot away.
export const heroDot = { x: 0, y: 0, d: 0, ready: false, taken: false };
