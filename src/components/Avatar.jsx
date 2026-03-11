import { getAvatarColor, getAvatarEmoji, getInitials } from "../utils/avatars";

function Avatar({ name, size = "md", useEmoji = true, className = "" }) {
  const color = getAvatarColor(name);
  const emoji = getAvatarEmoji(name);
  const initials = getInitials(name);

  const sizeClasses = {
    sm: "w-8 h-8 text-sm",
    md: "w-12 h-12 text-xl",
    lg: "w-16 h-16 text-2xl",
    xl: "w-20 h-20 text-3xl",
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-full flex items-center justify-center
        bg-gradient-to-br ${color}
        shadow-lg font-bold
        ${className}
      `}
    >
      {useEmoji ? emoji : initials}
    </div>
  );
}

export default Avatar;
