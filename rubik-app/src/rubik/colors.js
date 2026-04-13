// Official WCA Rubik color palette
export const FACE_COLORS = {
  U: 0xffffff, // White  – Top
  R: 0x800000, // Red    – Right
  F: 0x009b48, // Green  – Front
  D: 0xffd500, // Yellow – Bottom
  L: 0xf38b0d, // Orange – Left
  B: 0x0046ad, // Blue   – Back
  X: 0x111111, // Black  – Hidden / inner face
};

// Face index → face letter mapping
export const FACE_ORDER = ['U', 'R', 'F', 'D', 'L', 'B'];

// Face letter → base index in 54-element array
export const FACE_BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };

// Color for materials (threejs hex numbers)
export const STICKER_EMISSIVE = {
  U: 0x444444,
  R: 0x2a0000,
  F: 0x002200,
  D: 0x333300,
  L: 0x221100,
  B: 0x000044,
  X: 0x000000,
};
