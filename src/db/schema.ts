import {
  boolean,
  date,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('viewer'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const profile = pgTable('profile', {
  key: varchar('key', { length: 100 }).primaryKey(),
  value: text('value').notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const projects = pgTable('projects', {
  id: varchar('id', { length: 64 }).primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description').notNull(),
  platform: varchar('platform', { length: 40 }).notNull().default('Website'),
  tech: text('tech').notNull().default(''),
  sector: varchar('sector', { length: 100 }).notNull().default('DevOps'),
  country: varchar('country', { length: 100 }).notNull().default('Indonesia'),
  demoUrl: text('demo_url').default(''),
  image: text('image').default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const clients = pgTable('clients', {
  id: varchar('id', { length: 64 }).primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
  country: varchar('country', { length: 100 }).notNull().default('Indonesia'),
  category: varchar('category', { length: 100 }).notNull().default('Technology'),
  description: text('description').default(''),
  logo: text('logo').default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const experiences = pgTable('experiences', {
  id: varchar('id', { length: 64 }).primaryKey(),
  role: varchar('role', { length: 200 }).notNull(),
  company: varchar('company', { length: 200 }).notNull(),
  location: varchar('location', { length: 150 }).default(''),
  startMonth: varchar('start_month', { length: 20 }).notNull(),
  startYear: varchar('start_year', { length: 10 }).notNull(),
  endMonth: varchar('end_month', { length: 20 }).default(''),
  endYear: varchar('end_year', { length: 10 }).default(''),
  isPresent: boolean('is_present').notNull().default(false),
  description: text('description').notNull().default(''),
  tags: text('tags').default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const skills = pgTable('skills', {
  id: varchar('id', { length: 64 }).primaryKey(),
  category: varchar('category', { length: 150 }).notNull(),
  description: text('description').default(''),
  items: text('items').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const blogs = pgTable('blogs', {
  id: varchar('id', { length: 64 }).primaryKey(),
  title: varchar('title', { length: 250 }).notNull(),
  date: date('date', { mode: 'string' }).notNull(),
  category: varchar('category', { length: 100 }).notNull().default('Dev Ops'),
  excerpt: text('excerpt').default(''),
  url: text('url').default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const messages = pgTable('messages', {
  id: varchar('id', { length: 64 }).primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
  email: varchar('email', { length: 200 }).notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
