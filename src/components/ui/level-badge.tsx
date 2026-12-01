import type { Level } from '@/lib/schemas';
import { strings } from '@/lib/strings';

type LevelBadgeProps = {
  level: Level;
};

/** Difficulty/level pill; always carries text so colour is not the only cue. */
export function LevelBadge({ level }: LevelBadgeProps) {
  return <span className={`level-badge level-badge-${level}`}>{strings.level[level]}</span>;
}