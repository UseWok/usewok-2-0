export function accountAvatar(profile, user) {
  if (profile?.preferences?.avatar_hidden) return null;
  return profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;
}