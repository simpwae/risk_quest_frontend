// Avatar colors based on name hash
const AVATAR_COLORS = [
  "from-purple-500 to-pink-500",
  "from-blue-500 to-cyan-500",
  "from-green-500 to-emerald-500",
  "from-orange-500 to-red-500",
  "from-pink-500 to-rose-500",
  "from-indigo-500 to-purple-500",
  "from-teal-500 to-green-500",
  "from-yellow-500 to-orange-500",
  "from-cyan-500 to-blue-500",
  "from-rose-500 to-pink-500",
];

// Animal emojis for avatars
const AVATAR_EMOJIS = [
  "🦊",
  "🐼",
  "🦁",
  "🐯",
  "🐻",
  "🐨",
  "🐵",
  "🦄",
  "🐲",
  "🦅",
  "🐺",
  "🦈",
  "🐬",
  "🦋",
  "🐢",
  "🐙",
  "🦜",
  "🐧",
  "🦉",
  "🐸",
];

/**
 * Generate a consistent color based on a string (nickname)
 */
export function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

/**
 * Get an emoji for avatar based on name
 */
export function getAvatarEmoji(name) {
  if (!name) return AVATAR_EMOJIS[0];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return AVATAR_EMOJIS[Math.abs(hash) % AVATAR_EMOJIS.length];
}

/**
 * Get initials from nickname (max 2 characters)
 */
export function getInitials(name) {
  if (!name) return "?";

  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 * Avatar component props helper
 */
export function getAvatarProps(name, useEmoji = true) {
  return {
    color: getAvatarColor(name),
    emoji: useEmoji ? getAvatarEmoji(name) : null,
    initials: getInitials(name),
  };
}
