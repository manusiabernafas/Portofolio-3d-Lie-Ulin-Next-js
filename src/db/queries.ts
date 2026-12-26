import crypto from 'node:crypto';
import { asc, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  blogs,
  clients,
  experiences,
  messages,
  profile,
  projects,
  skills,
  users,
} from './schema.ts';
import type {
  Blog,
  Client,
  ContactMessage,
  Experience,
  Platform,
  PortfolioPayload,
  ProfileData,
  Project,
  Skill,
} from '../types/portfolio.ts';

export const DEFAULT_PROFILE: ProfileData = {
  name: 'M Lie Ulin Nuha',
  roles: 'Dev Ops, Marketer 6.0, Finance Data Analyst',
  email: 'liequenzoekamailani@gmail.com',
  location: 'Jombang, East Java, Indonesia',
  availability: 'Open to opportunities',
  linkedin: 'https://www.linkedin.com/in/lie-ulin-nuha-607601320/',
  github: 'https://github.com/manusiabernafas',
  researchgate: 'https://www.researchgate.net/profile/Mlie-Nuha',
  cvCreative: '/cv/cv-creative.pdf',
  cvAts: '/cv/cv-ats.pdf',
  heroPurpleUrl: '/images/hero-purple.png',
  charLimeUrl: '/images/char-lime.png',
  charNovaUrl: '/images/char-nova.png',
  charPixelUrl: '/images/char-pixel.png',
  bioEn:
    'A multidisciplinary builder fusing DevOps automation, Marketer 6.0 human-centric AI growth, and Finance Data Analytics. I ship resilient cloud pipelines, high-converting funnels, and crystal-clear executive dashboards.',
  bioId:
    'Profesional multidisiplin yang memadukan otomatisasi DevOps, strategi AI human-centric Marketer 6.0, dan Analisis Data Keuangan. Saya membangun pipeline cloud yang tangguh, funnel pertumbuhan berkonversi tinggi, dan dashboard eksekutif yang tajam.',
};

function wrapDbError(context: string, error: unknown): never {
  console.error(`Database error (${context}):`, error);
  throw new Error('Database operation failed. Please try again later.', { cause: error });
}

function genId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function mapProject(row: typeof projects.$inferSelect): Project {
  const validPlatform: Platform =
    row.platform === 'Mobile' || row.platform === 'Desktop' ? row.platform : 'Website';
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    platform: validPlatform,
    tech: row.tech,
    sector: row.sector,
    country: row.country,
    demo_url: row.demoUrl ?? '',
    image: row.image ?? '',
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

function mapClient(row: typeof clients.$inferSelect): Client {
  return {
    id: row.id,
    name: row.name,
    country: row.country,
    category: row.category,
    description: row.description ?? '',
    logo: row.logo ?? '',
    created_at: row.createdAt.toISOString(),
  };
}

function mapExperience(row: typeof experiences.$inferSelect): Experience {
  return {
    id: row.id,
    role: row.role,
    company: row.company,
    location: row.location ?? '',
    start_month: row.startMonth,
    start_year: row.startYear,
    end_month: row.endMonth ?? '',
    end_year: row.endYear ?? '',
    is_present: row.isPresent,
    description: row.description,
    tags: row.tags ?? '',
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

function mapSkill(row: typeof skills.$inferSelect): Skill {
  return {
    id: row.id,
    category: row.category,
    description: row.description ?? '',
    items: row.items,
    sort_order: row.sortOrder,
    updated_at: row.updatedAt.toISOString(),
  };
}

function mapBlog(row: typeof blogs.$inferSelect): Blog {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    category: row.category,
    excerpt: row.excerpt ?? '',
    url: row.url ?? '',
    created_at: row.createdAt.toISOString(),
  };
}

function mapMessage(row: typeof messages.$inferSelect): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    is_read: row.isRead,
    created_at: row.createdAt.toISOString(),
  };
}

export async function upsertUserAndCheckAdmin(
  uid: string,
  email: string,
  forceAdmin: boolean,
) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    const nextRole = forceAdmin ? 'admin' : existing[0]?.role ?? 'viewer';
    const [row] = await db
      .insert(users)
      .values({ uid, email, role: nextRole })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, role: nextRole },
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('upsertUser', error);
  }
}

export async function getProfileMap(): Promise<ProfileData> {
  try {
    const rows = await db.select().from(profile);
    const merged: ProfileData = { ...DEFAULT_PROFILE };
    for (const row of rows) {
      merged[row.key] = row.value;
    }
    return merged;
  } catch (error) {
    wrapDbError('getProfileMap', error);
  }
}

export async function updateProfileEntries(entries: Record<string, string>): Promise<ProfileData> {
  try {
    const now = new Date();
    for (const [key, value] of Object.entries(entries)) {
      await db
        .insert(profile)
        .values({ key, value, updatedAt: now })
        .onConflictDoUpdate({
          target: profile.key,
          set: { value, updatedAt: now },
        });
    }
    return getProfileMap();
  } catch (error) {
    wrapDbError('updateProfileEntries', error);
  }
}

export async function getPublicPortfolio(): Promise<PortfolioPayload> {
  try {
    const [profileMap, projectRows, clientRows, experienceRows, skillRows, blogRows] =
      await Promise.all([
        getProfileMap(),
        db.select().from(projects).orderBy(desc(projects.createdAt)),
        db.select().from(clients).orderBy(desc(clients.createdAt)),
        db
          .select()
          .from(experiences)
          .orderBy(desc(experiences.isPresent), desc(experiences.startYear), desc(experiences.createdAt)),
        db.select().from(skills).orderBy(asc(skills.sortOrder), asc(skills.category)),
        db.select().from(blogs).orderBy(desc(blogs.date), desc(blogs.createdAt)),
      ]);

    const mappedProjects = projectRows.map(mapProject);
    const mappedClients = clientRows.map(mapClient);
    const mappedExperiences = experienceRows.map(mapExperience);
    const mappedSkills = skillRows.map(mapSkill);
    const mappedBlogs = blogRows.map(mapBlog);

    return {
      profile: profileMap,
      projects: mappedProjects,
      clients: mappedClients,
      experiences: mappedExperiences,
      skills: mappedSkills,
      blogs: mappedBlogs,
      stats: {
        projects: mappedProjects.length,
        clients: mappedClients.length,
        experiences: mappedExperiences.length,
        blogs: mappedBlogs.length,
        skills: mappedSkills.length,
        activeRoles: mappedExperiences.filter((e) => e.is_present).length,
      },
    };
  } catch (error) {
    wrapDbError('getPublicPortfolio', error);
  }
}

export async function listProjects(): Promise<Project[]> {
  try {
    const rows = await db.select().from(projects).orderBy(desc(projects.createdAt));
    return rows.map(mapProject);
  } catch (error) {
    wrapDbError('listProjects', error);
  }
}

export async function createProject(data: Omit<Project, 'id' | 'created_at' | 'updated_at'> & { id?: string }): Promise<Project> {
  try {
    const id = data.id?.trim() || genId('p');
    const [row] = await db
      .insert(projects)
      .values({
        id,
        title: data.title,
        description: data.description,
        platform: data.platform,
        tech: data.tech,
        sector: data.sector,
        country: data.country,
        demoUrl: data.demo_url,
        image: data.image,
      })
      .returning();
    return mapProject(row);
  } catch (error) {
    wrapDbError('createProject', error);
  }
}

export async function updateProject(
  id: string,
  data: Omit<Project, 'id' | 'created_at' | 'updated_at'>,
): Promise<Project | null> {
  try {
    const [row] = await db
      .update(projects)
      .set({
        title: data.title,
        description: data.description,
        platform: data.platform,
        tech: data.tech,
        sector: data.sector,
        country: data.country,
        demoUrl: data.demo_url,
        image: data.image,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();
    return row ? mapProject(row) : null;
  } catch (error) {
    wrapDbError('updateProject', error);
  }
}

export async function deleteProject(id: string): Promise<boolean> {
  try {
    const deleted = await db.delete(projects).where(eq(projects.id, id)).returning({ id: projects.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteProject', error);
  }
}

export async function listClients(): Promise<Client[]> {
  try {
    const rows = await db.select().from(clients).orderBy(desc(clients.createdAt));
    return rows.map(mapClient);
  } catch (error) {
    wrapDbError('listClients', error);
  }
}

export async function createClient(data: Omit<Client, 'id' | 'created_at'> & { id?: string }): Promise<Client> {
  try {
    const id = data.id?.trim() || genId('c');
    const [row] = await db
      .insert(clients)
      .values({
        id,
        name: data.name,
        country: data.country,
        category: data.category,
        description: data.description,
        logo: data.logo,
      })
      .returning();
    return mapClient(row);
  } catch (error) {
    wrapDbError('createClient', error);
  }
}

export async function updateClient(
  id: string,
  data: Omit<Client, 'id' | 'created_at'>,
): Promise<Client | null> {
  try {
    const [row] = await db
      .update(clients)
      .set({
        name: data.name,
        country: data.country,
        category: data.category,
        description: data.description,
        logo: data.logo,
      })
      .where(eq(clients.id, id))
      .returning();
    return row ? mapClient(row) : null;
  } catch (error) {
    wrapDbError('updateClient', error);
  }
}

export async function deleteClient(id: string): Promise<boolean> {
  try {
    const deleted = await db.delete(clients).where(eq(clients.id, id)).returning({ id: clients.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteClient', error);
  }
}

export async function listExperiences(): Promise<Experience[]> {
  try {
    const rows = await db
      .select()
      .from(experiences)
      .orderBy(desc(experiences.isPresent), desc(experiences.startYear), desc(experiences.createdAt));
    return rows.map(mapExperience);
  } catch (error) {
    wrapDbError('listExperiences', error);
  }
}

export async function createExperience(
  data: Omit<Experience, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<Experience> {
  try {
    const id = data.id?.trim() || genId('exp');
    const [row] = await db
      .insert(experiences)
      .values({
        id,
        role: data.role,
        company: data.company,
        location: data.location,
        startMonth: data.start_month,
        startYear: data.start_year,
        endMonth: data.is_present ? '' : data.end_month,
        endYear: data.is_present ? '' : data.end_year,
        isPresent: data.is_present,
        description: data.description,
        tags: data.tags,
      })
      .returning();
    return mapExperience(row);
  } catch (error) {
    wrapDbError('createExperience', error);
  }
}

export async function updateExperience(
  id: string,
  data: Omit<Experience, 'id' | 'created_at' | 'updated_at'>,
): Promise<Experience | null> {
  try {
    const [row] = await db
      .update(experiences)
      .set({
        role: data.role,
        company: data.company,
        location: data.location,
        startMonth: data.start_month,
        startYear: data.start_year,
        endMonth: data.is_present ? '' : data.end_month,
        endYear: data.is_present ? '' : data.end_year,
        isPresent: data.is_present,
        description: data.description,
        tags: data.tags,
        updatedAt: new Date(),
      })
      .where(eq(experiences.id, id))
      .returning();
    return row ? mapExperience(row) : null;
  } catch (error) {
    wrapDbError('updateExperience', error);
  }
}

export async function deleteExperience(id: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(experiences)
      .where(eq(experiences.id, id))
      .returning({ id: experiences.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteExperience', error);
  }
}

export async function listSkills(): Promise<Skill[]> {
  try {
    const rows = await db.select().from(skills).orderBy(asc(skills.sortOrder), asc(skills.category));
    return rows.map(mapSkill);
  } catch (error) {
    wrapDbError('listSkills', error);
  }
}

export async function createSkill(data: Omit<Skill, 'id' | 'updated_at'> & { id?: string }): Promise<Skill> {
  try {
    const id = data.id?.trim() || genId('sk');
    const [row] = await db
      .insert(skills)
      .values({
        id,
        category: data.category,
        description: data.description,
        items: data.items,
        sortOrder: data.sort_order,
      })
      .returning();
    return mapSkill(row);
  } catch (error) {
    wrapDbError('createSkill', error);
  }
}

export async function updateSkill(id: string, data: Omit<Skill, 'id' | 'updated_at'>): Promise<Skill | null> {
  try {
    const [row] = await db
      .update(skills)
      .set({
        category: data.category,
        description: data.description,
        items: data.items,
        sortOrder: data.sort_order,
        updatedAt: new Date(),
      })
      .where(eq(skills.id, id))
      .returning();
    return row ? mapSkill(row) : null;
  } catch (error) {
    wrapDbError('updateSkill', error);
  }
}

export async function deleteSkill(id: string): Promise<boolean> {
  try {
    const deleted = await db.delete(skills).where(eq(skills.id, id)).returning({ id: skills.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteSkill', error);
  }
}

export async function listBlogs(): Promise<Blog[]> {
  try {
    const rows = await db.select().from(blogs).orderBy(desc(blogs.date), desc(blogs.createdAt));
    return rows.map(mapBlog);
  } catch (error) {
    wrapDbError('listBlogs', error);
  }
}

export async function createBlog(data: Omit<Blog, 'id' | 'created_at'> & { id?: string }): Promise<Blog> {
  try {
    const id = data.id?.trim() || genId('b');
    const [row] = await db
      .insert(blogs)
      .values({
        id,
        title: data.title,
        date: data.date,
        category: data.category,
        excerpt: data.excerpt,
        url: data.url,
      })
      .returning();
    return mapBlog(row);
  } catch (error) {
    wrapDbError('createBlog', error);
  }
}

export async function updateBlog(id: string, data: Omit<Blog, 'id' | 'created_at'>): Promise<Blog | null> {
  try {
    const [row] = await db
      .update(blogs)
      .set({
        title: data.title,
        date: data.date,
        category: data.category,
        excerpt: data.excerpt,
        url: data.url,
      })
      .where(eq(blogs.id, id))
      .returning();
    return row ? mapBlog(row) : null;
  } catch (error) {
    wrapDbError('updateBlog', error);
  }
}

export async function deleteBlog(id: string): Promise<boolean> {
  try {
    const deleted = await db.delete(blogs).where(eq(blogs.id, id)).returning({ id: blogs.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteBlog', error);
  }
}

export async function listMessages(): Promise<ContactMessage[]> {
  try {
    const rows = await db.select().from(messages).orderBy(desc(messages.createdAt));
    return rows.map(mapMessage);
  } catch (error) {
    wrapDbError('listMessages', error);
  }
}

export async function createMessage(data: { name: string; email: string; message: string }): Promise<ContactMessage> {
  try {
    const id = genId('msg');
    const [row] = await db
      .insert(messages)
      .values({
        id,
        name: data.name,
        email: data.email,
        message: data.message,
        isRead: false,
      })
      .returning();
    return mapMessage(row);
  } catch (error) {
    wrapDbError('createMessage', error);
  }
}

export async function updateMessageReadStatus(id: string, isRead: boolean): Promise<ContactMessage | null> {
  try {
    const [row] = await db
      .update(messages)
      .set({ isRead })
      .where(eq(messages.id, id))
      .returning();
    return row ? mapMessage(row) : null;
  } catch (error) {
    wrapDbError('updateMessageReadStatus', error);
  }
}

export async function deleteMessage(id: string): Promise<boolean> {
  try {
    const deleted = await db.delete(messages).where(eq(messages.id, id)).returning({ id: messages.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteMessage', error);
  }
}

export async function getAdminCounts() {
  try {
    const [pCount, cCount, eCount, sCount, bCount, unreadCount, activeRolesCount] =
      await Promise.all([
        db.select({ count: sql<number>`count(*)::int` }).from(projects),
        db.select({ count: sql<number>`count(*)::int` }).from(clients),
        db.select({ count: sql<number>`count(*)::int` }).from(experiences),
        db.select({ count: sql<number>`count(*)::int` }).from(skills),
        db.select({ count: sql<number>`count(*)::int` }).from(blogs),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(messages)
          .where(eq(messages.isRead, false)),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(experiences)
          .where(eq(experiences.isPresent, true)),
      ]);
    return {
      projects: pCount[0]?.count ?? 0,
      clients: cCount[0]?.count ?? 0,
      experiences: eCount[0]?.count ?? 0,
      skills: sCount[0]?.count ?? 0,
      blogs: bCount[0]?.count ?? 0,
      unreadMessages: unreadCount[0]?.count ?? 0,
      activeRoles: activeRolesCount[0]?.count ?? 0,
    };
  } catch (error) {
    wrapDbError('getAdminCounts', error);
  }
}
