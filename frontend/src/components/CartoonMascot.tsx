import { useState } from 'react';
import { motion } from 'framer-motion';
import { randomJoke } from '../data/jokes';

export type MascotMood = 'happy' | 'excited' | 'thinking' | 'alert';

interface CartoonMascotProps {
  mood?: MascotMood;
  name?: string;
  quote: string;
  emoji?: string;
  onHide?: () => void;
}

/**
 * 3D-shaded SVG cartoonish helper character ("ByteBot") with glossy specular highlights,
 * bouncy animation, interactive joke shuffler, and optional hide button.
 */
export function CartoonMascot({
  mood = 'happy',
  name = 'BYTEBOT // 3D MENTOR',
  quote,
  emoji = '🤖',
  onHide,
}: CartoonMascotProps) {
  const [jokeOverride, setJokeOverride] = useState<{ text: string; tag: string; emoji: string } | null>(null);
  const eyeScaleY = mood === 'excited' ? 1.25 : mood === 'alert' ? 1.3 : 1;
  const mouthPath =
    mood === 'excited' || jokeOverride
      ? 'M 33 57 Q 45 68 57 57'
      : mood === 'alert'
        ? 'M 36 60 Q 45 54 54 60'
        : mood === 'thinking'
          ? 'M 36 59 L 54 57'
          : 'M 34 57 Q 45 65 56 57';

  const shuffleJoke = () => {
    setJokeOverride(randomJoke(jokeOverride?.text));
  };

  return (
    <div className="mascot-card glass-3d">
      <motion.div
        className="mascot-avatar-wrap"
        animate={{ y: [0, -5, 0], rotate: [0, -1.5, 1.5, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        onClick={shuffleJoke}
        title="Click ByteBot for a fresh DSA joke!"
        style={{ cursor: 'pointer' }}
      >
        <svg className="mascot-svg" viewBox="0 0 90 96" role="img" aria-label={name}>
          <defs>
            <radialGradient id="bot-head-grad" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#3B3B45" />
              <stop offset="55%" stopColor="#18181D" />
              <stop offset="100%" stopColor="#09090B" />
            </radialGradient>
            <radialGradient id="bot-orb-grad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FF8E8E" />
              <stop offset="45%" stopColor="#FF3030" />
              <stop offset="100%" stopColor="#990000" />
            </radialGradient>
            <linearGradient id="bot-visor-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#050507" />
              <stop offset="100%" stopColor="#191922" />
            </linearGradient>
          </defs>

          <ellipse cx="45" cy="90" rx="25" ry="4.5" fill="rgba(255,48,48,0.22)" />
          <line x1="45" y1="10" x2="45" y2="23" stroke="#CFCFCF" strokeWidth="3.5" strokeLinecap="round" />
          <motion.circle
            cx="45"
            cy="9"
            r="6"
            fill="url(#bot-orb-grad)"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          <circle cx="43" cy="7" r="1.8" fill="#FFFFFF" opacity="0.85" />

          <rect x="6" y="40" width="10" height="22" rx="5" fill="#FF3030" stroke="#000" strokeWidth="2" />
          <rect x="74" y="40" width="10" height="22" rx="5" fill="#FF3030" stroke="#000" strokeWidth="2" />

          <rect
            x="14"
            y="22"
            width="62"
            height="58"
            rx="19"
            fill="url(#bot-head-grad)"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="2.2"
          />
          <path
            d="M 24 30 Q 34 25 48 26"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="3"
            strokeLinecap="round"
          />

          <rect x="22" y="34" width="46" height="34" rx="12" fill="url(#bot-visor-grad)" stroke="#2F2F39" strokeWidth="1.5" />

          <motion.g
            animate={{ scaleY: [eyeScaleY, 0.15, eyeScaleY] }}
            transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.04, 0.08] }}
            style={{ transformOrigin: '35px 47px' }}
          >
            <circle cx="35" cy="47" r="5.4" fill="#FF3030" />
            <circle cx="33.5" cy="45" r="2" fill="#FFFFFF" />
          </motion.g>
          <motion.g
            animate={{ scaleY: [eyeScaleY, 0.15, eyeScaleY] }}
            transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.04, 0.08] }}
            style={{ transformOrigin: '55px 47px' }}
          >
            <circle cx="55" cy="47" r="5.4" fill="#FF3030" />
            <circle cx="53.5" cy="45" r="2" fill="#FFFFFF" />
          </motion.g>

          <path d={mouthPath} fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="27" cy="54" r="2.6" fill="#FF3030" opacity="0.35" />
          <circle cx="63" cy="54" r="2.6" fill="#FF3030" opacity="0.35" />
        </svg>
      </motion.div>

      <div className="mascot-bubble">
        <div className="mascot-header">
          <span className="mascot-name">
            {jokeOverride ? `${jokeOverride.emoji} JOKE DROP // ${jokeOverride.tag}` : `${emoji} ${name}`}
          </span>
          <div className="mascot-actions">
            <button type="button" className="mini-action-btn" onClick={shuffleJoke}>
              😂 {jokeOverride ? 'ANOTHER JOKE' : 'TELL A JOKE'}
            </button>
            {jokeOverride && (
              <button type="button" className="mini-action-btn" onClick={() => setJokeOverride(null)}>
                ↩ TIP
              </button>
            )}
            {onHide && (
              <button type="button" className="panel-hide-btn" onClick={onHide} title="Hide mascot">
                HIDE ✕
              </button>
            )}
          </div>
        </div>
        <p className="mascot-quote">{jokeOverride ? jokeOverride.text : quote}</p>
      </div>
    </div>
  );
}
