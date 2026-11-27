import { CharacterConfig, UnlockableOption } from '../types/game';

export const SKIN_TONES: UnlockableOption[] = [
  { id: 'skin-peach', label: 'Warm Peach', color: '#FCD5B5', cost: 0 },
  { id: 'skin-honey', label: 'Golden Honey', color: '#E8B88A', cost: 0 },
  { id: 'skin-caramel', label: 'Caramel', color: '#C68642', cost: 0 },
  { id: 'skin-chestnut', label: 'Chestnut', color: '#8D5524', cost: 0 },
  { id: 'skin-ivory', label: 'Ivory', color: '#FFE8D6', cost: 0 },
];

export const EYE_COLORS: UnlockableOption[] = [
  { id: 'ecolor-brown', label: 'Warm Brown', color: '#5C3A21', cost: 0 },
  { id: 'ecolor-blue', label: 'Ocean Blue', color: '#2563EB', cost: 0 },
  { id: 'ecolor-green', label: 'Emerald', color: '#15803D', cost: 0 },
  { id: 'ecolor-hazel', label: 'Hazel', color: '#A16207', cost: 0 },
  { id: 'ecolor-gray', label: 'Storm Gray', color: '#475569', cost: 0 },
  { id: 'ecolor-violet', label: 'Starlight Violet', color: '#7C3AED', cost: 15 },
];

export const HAIR_STYLES: UnlockableOption[] = [
  { id: 'hair-bob', label: 'Cozy Bob', emoji: '💁‍♀️', cost: 0 },
  { id: 'hair-pigtails', label: 'Pigtails', emoji: '🎀', cost: 0 },
  { id: 'hair-long', label: 'Long Waves', emoji: '✨', cost: 0 },
  { id: 'hair-buns', label: 'Space Buns', emoji: '🌟', cost: 15 },
  { id: 'hair-curly', label: 'Curly Puff', emoji: '☁️', cost: 15 },
];

export const HAIR_COLORS: UnlockableOption[] = [
  { id: 'hcolor-brown', label: 'Cocoa', color: '#5C3A21', cost: 0 },
  { id: 'hcolor-black', label: 'Midnight', color: '#1F2937', cost: 0 },
  { id: 'hcolor-blonde', label: 'Honey', color: '#EAB308', cost: 0 },
  { id: 'hcolor-ginger', label: 'Autumn', color: '#D97706', cost: 0 },
  { id: 'hcolor-lavender', label: 'Lavender Magic', color: '#A855F7', cost: 20 },
  { id: 'hcolor-bubblegum', label: 'Bubblegum Pink', color: '#EC4899', cost: 20 },
  { id: 'hcolor-teal', label: 'Mermaid Teal', color: '#14B8A6', cost: 25 },
];

export const OUTFITS: UnlockableOption[] = [
  { id: 'outfit-sweater', label: 'Cozy Sweater', emoji: '🧥', cost: 0 },
  { id: 'outfit-star-dress', label: 'Star Dress', emoji: '👗', cost: 0 },
  { id: 'outfit-cape', label: 'Magic Cape', emoji: '🦸‍♀️', cost: 25 },
  { id: 'outfit-spacesuit', label: 'Space Suit', emoji: '👩‍🚀', cost: 35 },
  { id: 'outfit-apron', label: 'Baker Apron', emoji: '🧁', cost: 30 },
];

export const OUTFIT_COLORS: UnlockableOption[] = [
  { id: 'ocolor-purple', label: 'Violet', color: '#8B5CF6', cost: 0 },
  { id: 'ocolor-pink', label: 'Berry', color: '#EC4899', cost: 0 },
  { id: 'ocolor-sky', label: 'Sky Blue', color: '#38BDF8', cost: 0 },
  { id: 'ocolor-mint', label: 'Mint', color: '#10B981', cost: 0 },
  { id: 'ocolor-sunshine', label: 'Sunshine', color: '#F59E0B', cost: 10 },
];

export const ACCESSORIES: UnlockableOption[] = [
  { id: 'acc-none', label: 'None', emoji: '—', cost: 0 },
  { id: 'acc-bow', label: 'Sparkle Bow', emoji: '🎀', cost: 0 },
  { id: 'acc-glasses', label: 'Star Glasses', emoji: '👓', cost: 15 },
  { id: 'acc-cat-ears', label: 'Cat Ears', emoji: '🐱', cost: 20 },
  { id: 'acc-crown', label: 'Royal Crown', emoji: '👑', cost: 35 },
  { id: 'acc-wizard', label: 'Wizard Hat', emoji: '🧙‍♀️', cost: 40 },
  { id: 'acc-chef', label: 'Chef Hat', emoji: '👩‍🍳', cost: 30 },
];

export const COMPANIONS: UnlockableOption[] = [
  { id: 'comp-none', label: 'Solo', emoji: '✨', cost: 0 },
  { id: 'comp-cat', label: 'Mochi the Cat', emoji: '🐱', cost: 0 },
  { id: 'comp-owl', label: 'Pip the Owl', emoji: '🦉', cost: 25 },
  { id: 'comp-bunny', label: 'Clover Bunny', emoji: '🐰', cost: 25 },
  { id: 'comp-dragon', label: 'Ember Dragon', emoji: '🐉', cost: 50 },
  { id: 'comp-unicorn', label: 'Nova Unicorn', emoji: '🦄', cost: 60 },
];

export const DEFAULT_CHARACTER: CharacterConfig = {
  name: 'Winter',
  skinTone: 'skin-peach',
  eyeColor: 'ecolor-brown',
  hairStyle: 'hair-long',
  hairColor: 'hcolor-brown',
  outfit: 'outfit-sweater',
  outfitColor: 'ocolor-purple',
  accessory: 'acc-bow',
  companion: 'comp-cat',
};

export function getFreeItemIds(): string[] {
  const all = [
    ...SKIN_TONES,
    ...EYE_COLORS,
    ...HAIR_STYLES,
    ...HAIR_COLORS,
    ...OUTFITS,
    ...OUTFIT_COLORS,
    ...ACCESSORIES,
    ...COMPANIONS,
  ];
  return all.filter((item) => item.cost === 0).map((item) => item.id);
}
