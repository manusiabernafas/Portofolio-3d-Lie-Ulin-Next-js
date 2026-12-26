import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  createBlog,
  createClient,
  createExperience,
  createMessage,
  createProject,
  createSkill,
  deleteBlog,
  deleteClient,
  deleteExperience,
  deleteMessage,
  deleteProject,
  deleteSkill,
  getAdminCounts,
  getProfileMap,
  getPublicPortfolio,
  listBlogs,
  listClients,
  listExperiences,
  listMessages,
  listProjects,
  listSkills,
  updateBlog,
  updateClient,
  updateExperience,
  updateMessageReadStatus,
  updateProfileEntries,
  updateProject,
  updateSkill,
} from './src/db/queries.ts';
import {
  ALLOWED_PROFILE_KEYS,
  URL_PROFILE_KEYS,
  blogSchema,
  clientSchema,
  contactSchema,
  experienceSchema,
  isSafeUrl,
  messagePatchSchema,
  profileUpdateSchema,
  projectSchema,
  skillSchema,
} from './src/lib/validation.ts';
import { getConfiguredAdminEmail, requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env['NODE_ENV'] === 'production';
const PORT = Number(process.env['PORT'] || 3000);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Minimal security headers without breaking AI Studio iframe embedding
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple in-memory rate limit for contact form submissions (per IP, 10 req / 15 min)
const contactRateMap = new Map<string, { count: number; resetAt: number }>();
function checkContactRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = contactRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    contactRateMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count += 1;
  return true;
}

// ---------- PUBLIC ROUTES ----------

app.get('/api/portfolio', async (_req: Request, res: Response) => {
  try {
    const data = await getPublicPortfolio();
    res.json(data);
  } catch (error) {
    console.error('GET /api/portfolio failed:', error);
    res.status(500).json({ error: 'Unable to load portfolio data right now.' });
  }
});

app.post('/api/contact', async (req: Request, res: Response) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkContactRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many messages sent. Please wait a few minutes.' });
      return;
    }

    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid contact form data.',
      });
      return;
    }

    const saved = await createMessage(parsed.data);
    res.status(201).json({ ok: true, id: saved.id });
  } catch (error) {
    console.error('POST /api/contact failed:', error);
    res.status(500).json({ error: 'Unable to send your message right now.' });
  }
});

// ---------- AUTH INSPECTION ROUTE ----------

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res: Response) => {
  res.json({
    uid: req.user?.uid,
    email: req.user?.email ?? '',
    isAdmin: Boolean(req.isAdmin),
    adminHint: getConfiguredAdminEmail(),
  });
});

// ---------- ADMIN CMS ROUTES (FIREBASE AUTH + ADMIN CHECK) ----------

app.get('/api/admin/stats', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const stats = await getAdminCounts();
    res.json({ stats });
  } catch (error) {
    console.error('GET /api/admin/stats failed:', error);
    res.status(500).json({ error: 'Unable to load CMS statistics.' });
  }
});

app.put('/api/admin/profile', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile update payload.' });
      return;
    }

    const allowedSet = new Set<string>(ALLOWED_PROFILE_KEYS);
    const sanitized: Record<string, string> = {};
    for (const [key, rawValue] of Object.entries(parsed.data)) {
      if (!allowedSet.has(key)) continue;
      const val = rawValue.trim();
      if (URL_PROFILE_KEYS.has(key) && !isSafeUrl(val)) {
        res.status(400).json({
          error: `Invalid URL for ${key}. Use https://, http://, or a relative /path.`,
        });
        return;
      }
      sanitized[key] = val;
    }

    if (Object.keys(sanitized).length === 0) {
      res.status(400).json({ error: 'No valid profile fields provided.' });
      return;
    }

    const updated = await updateProfileEntries(sanitized);
    res.json({ profile: updated });
  } catch (error) {
    console.error('PUT /api/admin/profile failed:', error);
    res.status(500).json({ error: 'Unable to save profile settings.' });
  }
});

app.get('/api/admin/:resource', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const resource = String(req.params['resource'] || '');
    switch (resource) {
      case 'profile':
        res.json({ data: await getProfileMap() });
        return;
      case 'projects':
        res.json({ data: await listProjects() });
        return;
      case 'clients':
        res.json({ data: await listClients() });
        return;
      case 'experiences':
        res.json({ data: await listExperiences() });
        return;
      case 'skills':
        res.json({ data: await listSkills() });
        return;
      case 'blogs':
        res.json({ data: await listBlogs() });
        return;
      case 'messages':
        res.json({ data: await listMessages() });
        return;
      default:
        res.status(404).json({ error: 'Unknown resource.' });
    }
  } catch (error) {
    console.error(`GET /api/admin/${req.params['resource']} failed:`, error);
    res.status(500).json({ error: 'Unable to load records.' });
  }
});

app.post('/api/admin/:resource', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const resource = String(req.params['resource'] || '');
    switch (resource) {
      case 'projects': {
        const parsed = projectSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' });
          return;
        }
        const created = await createProject(parsed.data);
        res.status(201).json({ data: created });
        return;
      }
      case 'clients': {
        const parsed = clientSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid client data.' });
          return;
        }
        const created = await createClient(parsed.data);
        res.status(201).json({ data: created });
        return;
      }
      case 'experiences': {
        const parsed = experienceSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid experience data.' });
          return;
        }
        const created = await createExperience(parsed.data);
        res.status(201).json({ data: created });
        return;
      }
      case 'skills': {
        const parsed = skillSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid skill data.' });
          return;
        }
        const created = await createSkill(parsed.data);
        res.status(201).json({ data: created });
        return;
      }
      case 'blogs': {
        const parsed = blogSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog data.' });
          return;
        }
        const created = await createBlog(parsed.data);
        res.status(201).json({ data: created });
        return;
      }
      default:
        res.status(404).json({ error: 'Unknown resource for creation.' });
    }
  } catch (error) {
    console.error(`POST /api/admin/${req.params['resource']} failed:`, error);
    res.status(500).json({ error: 'Unable to create record.' });
  }
});

app.put('/api/admin/:resource/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const resource = String(req.params['resource'] || '');
    const id = String(req.params['id'] || '').trim();
    if (!id || id.length > 64) {
      res.status(400).json({ error: 'Invalid record ID.' });
      return;
    }

    switch (resource) {
      case 'projects': {
        const parsed = projectSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' });
          return;
        }
        const updated = await updateProject(id, parsed.data);
        if (!updated) {
          res.status(404).json({ error: 'Project not found.' });
          return;
        }
        res.json({ data: updated });
        return;
      }
      case 'clients': {
        const parsed = clientSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid client data.' });
          return;
        }
        const updated = await updateClient(id, parsed.data);
        if (!updated) {
          res.status(404).json({ error: 'Client not found.' });
          return;
        }
        res.json({ data: updated });
        return;
      }
      case 'experiences': {
        const parsed = experienceSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid experience data.' });
          return;
        }
        const updated = await updateExperience(id, parsed.data);
        if (!updated) {
          res.status(404).json({ error: 'Experience not found.' });
          return;
        }
        res.json({ data: updated });
        return;
      }
      case 'skills': {
        const parsed = skillSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid skill data.' });
          return;
        }
        const updated = await updateSkill(id, parsed.data);
        if (!updated) {
          res.status(404).json({ error: 'Skill not found.' });
          return;
        }
        res.json({ data: updated });
        return;
      }
      case 'blogs': {
        const parsed = blogSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog data.' });
          return;
        }
        const updated = await updateBlog(id, parsed.data);
        if (!updated) {
          res.status(404).json({ error: 'Blog post not found.' });
          return;
        }
        res.json({ data: updated });
        return;
      }
      case 'messages': {
        const parsed = messagePatchSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid message status.' });
          return;
        }
        const updated = await updateMessageReadStatus(id, parsed.data.is_read);
        if (!updated) {
          res.status(404).json({ error: 'Message not found.' });
          return;
        }
        res.json({ data: updated });
        return;
      }
      default:
        res.status(404).json({ error: 'Unknown resource for update.' });
    }
  } catch (error) {
    console.error(`PUT /api/admin/${req.params['resource']}/${req.params['id']} failed:`, error);
    res.status(500).json({ error: 'Unable to update record.' });
  }
});

app.delete('/api/admin/:resource/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const resource = String(req.params['resource'] || '');
    const id = String(req.params['id'] || '').trim();
    if (!id || id.length > 64) {
      res.status(400).json({ error: 'Invalid record ID.' });
      return;
    }

    let ok = false;
    switch (resource) {
      case 'projects':
        ok = await deleteProject(id);
        break;
      case 'clients':
        ok = await deleteClient(id);
        break;
      case 'experiences':
        ok = await deleteExperience(id);
        break;
      case 'skills':
        ok = await deleteSkill(id);
        break;
      case 'blogs':
        ok = await deleteBlog(id);
        break;
      case 'messages':
        ok = await deleteMessage(id);
        break;
      default:
        res.status(404).json({ error: 'Unknown resource for deletion.' });
        return;
    }

    if (!ok) {
      res.status(404).json({ error: 'Record not found.' });
      return;
    }
    res.json({ ok: true, id });
  } catch (error) {
    console.error(`DELETE /api/admin/${req.params['resource']}/${req.params['id']} failed:`, error);
    res.status(500).json({ error: 'Unable to delete record.' });
  }
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// ---------- VITE DEV / STATIC SPA SERVING ----------

async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
