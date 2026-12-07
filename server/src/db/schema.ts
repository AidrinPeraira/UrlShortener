import {
  boolean,
  index,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { AccountStatus, AuthProvider, TokenType } from '@url-shortener/shared';

export const authProviderEnum = pgEnum('auth_provider_enum', [
  AuthProvider.LOCAL,
  AuthProvider.GOOGLE,
]);

export const accountStatusEnum = pgEnum('account_status_enum', [
  AccountStatus.ACTIVE,
  AccountStatus.SUSPENDED,
]);

export const tokenTypeEnum = pgEnum('token_type_enum', [
  TokenType.EMAIL_VERIFICATION,
  TokenType.PASSWORD_RESET,
]);

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 100 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }),
  authProvider: authProviderEnum('auth_provider').notNull().default(AuthProvider.LOCAL),
  accountStatus: accountStatusEnum('account_status')
    .notNull()
    .default(AccountStatus.ACTIVE),
  isVerified: boolean('is_verified').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;

export const verificationTokens = pgTable(
  'verification_tokens',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 255 }).notNull(),
    type: tokenTypeEnum().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('verification_tokens_user_id_type_idx').on(t.userId, t.type)],
);

export type VerificationTokenRow = typeof verificationTokens.$inferSelect;
export type NewVerificationTokenRow = typeof verificationTokens.$inferInsert;
