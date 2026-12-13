export function avatarSrc(avatar?: string | null): string {
  const path = avatar?.split(/[?#]/, 1)[0];
  if (!avatar || !path || /(?:^|\/)(?:avatars\/profile|default-avatar)\.png$/i.test(path)) {
    return "/default-avatar.svg";
  }
  return avatar;
}
