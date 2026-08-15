const AVATAR_GRADIENTS = [
  'from-cyan-500/30 to-purple-500/30 text-cyan-200 border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.15)]',
  'from-purple-500/30 to-pink-500/30 text-purple-200 border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.15)]',
  'from-pink-500/30 to-blue-500/30 text-pink-200 border-pink-500/40 shadow-[0_0_10px_rgba(244,63,94,0.15)]',
  'from-blue-500/30 to-cyan-500/30 text-blue-200 border-blue-500/40 shadow-[0_0_10px_rgba(59,130,246,0.15)]',
  'from-indigo-500/30 to-purple-500/30 text-indigo-200 border-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.15)]',
];

export function getFigureGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[index];
}

export function getInitials(name: string): string {
  if (!name) return '??';
  // Split by whitespace and filter out empty terms or common titles/articles
  const ignoredTitles = new Set([
    'king', 'queen', 'emperor', 'empress', 'mr', 'mrs', 'ms', 'dr', 'sir', 'lady', 
    'the', 'de', 'du', 'von', 'van', 'of', 'and'
  ]);
  const parts = name.trim().split(/\s+/).filter(p => p && !ignoredTitles.has(p.toLowerCase()));
  
  if (parts.length === 0) {
    // Fallback if everything is filtered out
    const fallbackParts = name.trim().split(/\s+/).filter(Boolean);
    if (fallbackParts.length === 0) return '??';
    if (fallbackParts.length === 1) return fallbackParts[0].substring(0, 2).toUpperCase();
    return (fallbackParts[0][0] + fallbackParts[fallbackParts.length - 1][0]).toUpperCase();
  }
  
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  
  // Use first letter of first word and first letter of last word
  const first = parts[0][0];
  const last = parts[parts.length - 1][0];
  return (first + last).toUpperCase();
}
