/**
 * Temporary audit helper: prints a compact digest of every level
 * (id, name, solution, goal type, par) for the difficulty assignment pass.
 * Run with: npx vite-node scripts/level-digest.ts
 */
import { allLevels, getSequenceForLevel, getLevelDifficulty } from '../src/levels';

for (const l of allLevels) {
  const seq = getSequenceForLevel(l.id)?.id ?? '?';
  const sol = l.solution.replace(/\s+/g, ' ').trim().slice(0, 110);
  const g = l.goal;
  const gtype = g.type + (g.type === 'result' || g.type === 'table' ? `(cols:${g.columns?.length ?? '?'},rows:${g.rows?.length ?? '?'})` : '');
  console.log(
    `${seq.padEnd(14)} ${l.id.padEnd(24)} d${getLevelDifficulty(l)} par${l.golfPar ?? '-'} ${gtype.padEnd(28)} ${sol}`,
  );
}
console.log('total:', allLevels.length);
