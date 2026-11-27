import React, { useEffect, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

export const AudioControls: React.FC = () => {
  const [musicOn, setMusicOn] = useState(() => soundEngine.isMusicEnabled());
  const [sfxOn, setSfxOn] = useState(() => soundEngine.isSfxEnabled());

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setMusicOn(soundEngine.isMusicEnabled());
      setSfxOn(soundEngine.isSfxEnabled());
    });
  }, []);

  return (
    <div className="audio-fab-bar" aria-label="Audio controls">
      <button
        type="button"
        className={`audio-fab ${musicOn ? '' : 'muted'}`}
        onClick={() => {
          const next = !musicOn;
          soundEngine.setMusicEnabled(next);
          if (next) soundEngine.playTap();
        }}
        title={musicOn ? 'Mute background music' : 'Turn on background music'}
        aria-pressed={musicOn}
      >
        {musicOn ? '🎵 Music' : '🔇 Music'}
      </button>
      <button
        type="button"
        className={`audio-fab ${sfxOn ? '' : 'muted'}`}
        onClick={() => {
          const next = !sfxOn;
          soundEngine.setSfxEnabled(next);
          if (next) soundEngine.playTap();
        }}
        title={sfxOn ? 'Mute sound effects' : 'Turn on sound effects'}
        aria-pressed={sfxOn}
      >
        {sfxOn ? '🔊 SFX' : '🔈 SFX'}
      </button>
    </div>
  );
};
