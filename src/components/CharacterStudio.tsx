import React, { useState } from 'react';
import {
  ACCESSORIES,
  COMPANIONS,
  EYE_COLORS,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFITS,
  OUTFIT_COLORS,
  SKIN_TONES,
} from '../data/character';
import { CharacterConfig, PlayerState, UnlockableOption } from '../types/game';
import { trackEvent } from '../utils/analytics';
import { soundEngine } from '../utils/soundEngine';
import { CharacterAvatar } from './CharacterAvatar';
import { CompanionSprite } from './CompanionSprite';
import { SceneBackdrop } from './SceneBackdrop';

interface CharacterStudioProps {
  player: PlayerState;
  onUpdateCharacter: (next: CharacterConfig) => void;
  onUnlockItem: (itemId: string, cost: number) => boolean;
  onBack: () => void;
}

type CategoryKey =
  | 'companion'
  | 'accessory'
  | 'outfit'
  | 'outfitColor'
  | 'hairStyle'
  | 'hairColor'
  | 'eyeColor'
  | 'skinTone';

const CATEGORIES: { key: CategoryKey; label: string; icon: string; options: UnlockableOption[] }[] = [
  { key: 'companion', label: 'Pals', icon: '🐾', options: COMPANIONS },
  { key: 'outfit', label: 'Outfits', icon: '👗', options: OUTFITS },
  { key: 'outfitColor', label: 'Outfit Color', icon: '🎨', options: OUTFIT_COLORS },
  { key: 'accessory', label: 'Hats & Flair', icon: '👑', options: ACCESSORIES },
  { key: 'hairStyle', label: 'Hair Style', icon: '✨', options: HAIR_STYLES },
  { key: 'hairColor', label: 'Hair Color', icon: '🌈', options: HAIR_COLORS },
  { key: 'eyeColor', label: 'Eye Color', icon: '💎', options: EYE_COLORS },
  { key: 'skinTone', label: 'Skin Tone', icon: '💛', options: SKIN_TONES },
];

export const CharacterStudio: React.FC<CharacterStudioProps> = ({
  player,
  onUpdateCharacter,
  onUnlockItem,
  onBack,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('outfit');
  const [notice, setNotice] = useState<string | null>(null);
  const [mood, setMood] = useState<'happy' | 'cheer'>('happy');

  const currentCat = CATEGORIES.find((c) => c.key === activeCategory) ?? CATEGORIES[0];

  const handleSelectOption = (option: UnlockableOption) => {
    const isUnlocked = option.cost === 0 || player.unlockedItems.includes(option.id);
    if (isUnlocked) {
      soundEngine.playTap();
      onUpdateCharacter({ ...player.character, [activeCategory]: option.id });
      setNotice(null);
      return;
    }

    if (player.stars < option.cost) {
      soundEngine.playLocked();
      setNotice(`You need ${option.cost - player.stars} more ⭐ to unlock ${option.label}!`);
      return;
    }

    const ok = onUnlockItem(option.id, option.cost);
    if (ok) {
      soundEngine.playUnlock();
      trackEvent('shop_unlock', {
        itemId: option.id,
        category: activeCategory,
        cost: option.cost,
      });
      onUpdateCharacter({ ...player.character, [activeCategory]: option.id });
      setMood('cheer');
      setNotice(`Unlocked ${option.label}! 🎉`);
      setTimeout(() => setMood('happy'), 1400);
    }
  };

  const renderOptionPreview = (opt: UnlockableOption) => {
    if (opt.color) {
      return (
        <span
          className="color-swatch"
          style={{ backgroundColor: opt.color }}
        />
      );
    }
    if (activeCategory === 'companion') {
      return <CompanionSprite companionId={opt.id} size={56} />;
    }
    // Render a live full-body mini preview wearing this exact outfit / hair style / accessory
    const previewCharacter: CharacterConfig = {
      ...player.character,
      [activeCategory]: opt.id,
      companion: 'comp-none',
    };
    return (
      <div className="option-figure-preview">
        <CharacterAvatar character={previewCharacter} size={68} mood="happy" />
      </div>
    );
  };

  return (
    <div className="page-with-scene">
      <SceneBackdrop scene="home" />
      <div className="studio-container scene-foreground">
      <div className="top-bar">
        <button className="btn btn-secondary" onClick={onBack}>
          ← Back to Worlds
        </button>
        <div className="star-pill">⭐ {player.stars} Stars</div>
      </div>

      <div className="studio-grid">
        <div className="card studio-preview">
          <CharacterAvatar character={player.character} size={196} mood={mood} />
          <label className="name-field">
            <span>Character Name</span>
            <input
              type="text"
              value={player.character.name}
              maxLength={18}
              onChange={(e) =>
                onUpdateCharacter({ ...player.character, name: e.target.value })
              }
              placeholder="Winter"
            />
          </label>
          {notice && <div className="studio-notice">{notice}</div>}
        </div>

        <div className="card studio-wardrobe">
          <h2>Character Studio & Star Shop</h2>
          <div className="category-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                className={`tab-btn ${cat.key === activeCategory ? 'active' : ''}`}
                onClick={() => {
                  setActiveCategory(cat.key);
                  setNotice(null);
                }}
              >
                <span>{cat.icon}</span> {cat.label}
              </button>
            ))}
          </div>

          <div className="option-grid">
            {currentCat.options.map((opt) => {
              const unlocked = opt.cost === 0 || player.unlockedItems.includes(opt.id);
              const selected = player.character[activeCategory] === opt.id;
              return (
                <button
                  key={opt.id}
                  className={`option-card ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`}
                  onClick={() => handleSelectOption(opt)}
                >
                  {renderOptionPreview(opt)}
                  <span className="option-label">{opt.label}</span>
                  {!unlocked ? (
                    <span className="option-price">⭐ {opt.cost}</span>
                  ) : selected ? (
                    <span className="option-equipped">Equipped</span>
                  ) : (
                    <span className="option-owned">Owned</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
