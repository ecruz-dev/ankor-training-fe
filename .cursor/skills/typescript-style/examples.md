# TypeScript Style Examples

## Exported API with explicit return type

```typescript
type User = {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
};

export const formatDisplayName = (user: User): string => `${user.displayName} <${user.email}>`;
```

## Flat types (no inline nesting)

```typescript
// Prefer this
type Address = {
  readonly line1: string;
  readonly city: string;
  readonly country: string;
};

type Customer = {
  readonly id: string;
  readonly name: string;
  readonly address: Address;
};

// Avoid this
type Customer = {
  readonly id: string;
  readonly name: string;
  readonly address: {
    line1: string;
    city: string;
    country: string;
  };
};
```

## Concurrent async with deferred await

```typescript
export const loadDashboard = async (userId: string): Promise<Dashboard> => {
  const userPromise = fetchUser(userId);
  const postsPromise = fetchPosts(userId);
  const settingsPromise = fetchSettings(userId);

  const user = await userPromise;
  const [posts, settings] = await Promise.all([postsPromise, settingsPromise]);

  return { user, posts, settings };
};
```

## Type-only imports

```typescript
import type { Skill } from '../services/skillsService';
import { listSkills } from '../services/skillsService';
```

## Readonly collections and config

```typescript
type AppConfig = {
  readonly apiBaseUrl: string;
  readonly retryLimit: number;
  readonly allowedOrigins: readonly string[];
};

const config = {
  apiBaseUrl: 'https://api.example.com',
  retryLimit: 3,
  allowedOrigins: ['https://app.example.com'],
} as const satisfies AppConfig;
```
