interface UserRecord {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  passwordHash: string;
  createdAt: Date;
}

interface PublicUser {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  created_at: Date | string;
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar_url: user.avatarUrl,
    created_at: user.createdAt
  };
}
