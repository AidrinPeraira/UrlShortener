import {
  bigint,
  bigserial,
  boolean,
  index,
  inet,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { AccountStatus, AuthProvider, LinkStatus, TokenType } from '@url-shortener/shared';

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

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: varchar({ length: 255 }).primaryKey(),
    familyId: varchar('family_id', { length: 255 }).notNull(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    familyExpiresAt: timestamp('family_expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    revoked: boolean().notNull().default(false),
  },
  (t) => [
    index('refresh_tokens_family_id_idx').on(t.familyId),
    index('refresh_tokens_user_id_idx').on(t.userId),
    index('refresh_tokens_family_expires_at_idx').on(t.familyExpiresAt),
  ],
);

export type RefreshTokenRow = typeof refreshTokens.$inferSelect;
export type NewRefreshTokenRow = typeof refreshTokens.$inferInsert;

export const linkStatusEnum = pgEnum('link_status_enum', [
  LinkStatus.ACTIVE,
  LinkStatus.INACTIVE,
]);

export const links = pgTable(
  'links',
  {
    id: bigserial({ mode: 'bigint' }).primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    longUrl: varchar('long_url', { length: 2048 }).notNull(),
    shortCode: varchar('short_code', { length: 7 }).unique(),
    status: linkStatusEnum().notNull().default(LinkStatus.ACTIVE),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (t) => [
    index('links_user_id_idx').on(t.userId),
    index('links_expires_at_idx')
      .on(t.expiresAt)
      .where(sql`deleted_at IS NULL`),
  ],
);

export type LinkRow = typeof links.$inferSelect;
export type NewLinkRow = typeof links.$inferInsert;

export const clickEvents = pgTable(
  'click_events',
  {
    id: bigserial({ mode: 'bigint' }).primaryKey(),
    linkId: bigint('link_id', { mode: 'bigint' })
      .notNull()
      .references(() => links.id, { onDelete: 'cascade' }),
    clickedAt: timestamp('clicked_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    referrer: varchar({ length: 2048 }),
    userAgent: varchar('user_agent', { length: 512 }),
    ipAddress: inet('ip_address'),
  },
  (t) => [
    index('click_events_link_id_clicked_at_idx').on(t.linkId, t.clickedAt),
  ],
);

export type ClickEventRow = typeof clickEvents.$inferSelect;
export type NewClickEventRow = typeof clickEvents.$inferInsert;
