interface UserRecord {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  passwordHash: string;
  createdAt: Date;
}

interface RecipeRecord {
  id: string;
  userId: string;
  title: string;
  data: unknown;
  createdAt: Date | string;
}

interface PublicUser {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  created_at: Date | string;
}

interface PublicRecipe {
  id: string;
  title: string;
  data: unknown;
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

export function toPublicRecipe(recipe: RecipeRecord): PublicRecipe {
  return {
    id: recipe.id,
    title: recipe.title,
    data: recipe.data,
    created_at: recipe.createdAt
  };
}
