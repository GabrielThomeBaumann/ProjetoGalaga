import { getAchievement } from '../game/achievements';
import styles from './AchievementUnlocked.module.css';

// Quantas conquistas aparecem por extenso (o canvas é pequeno no celular).
const MAX_SHOWN = 3;

/** Aviso das conquistas desbloqueadas na partida que acabou de terminar. */
export default function AchievementUnlocked({ ids }) {
  const items = ids.map(getAchievement).filter(Boolean);
  if (items.length === 0) return null;

  const shown = items.slice(0, MAX_SHOWN);
  const extra = items.length - shown.length;

  return (
    <div className={styles.box} role="status">
      <span className={styles.title}>
        {items.length > 1 ? 'Conquistas desbloqueadas!' : 'Conquista desbloqueada!'}
      </span>
      {shown.map((achievement) => (
        <span key={achievement.id} className={styles.name}>
          {achievement.name}
        </span>
      ))}
      {extra > 0 && <span className={styles.more}>+ {extra} mais</span>}
    </div>
  );
}