import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Briefcase,
  Check,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  UserCircle2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import { getCopy } from '../lib/i18n.ts';
import type {
  Blog,
  Client,
  ContactMessage,
  Experience,
  Language,
  Platform,
  ProfileData,
  Project,
  Skill,
} from '../types/portfolio.ts';
import { useToast } from '../components/ToastProvider.tsx';
import { StudioMascot } from '../components/StudioMascot.tsx';

interface CmsPageProps {
  lang: Language;
  onPortfolioChanged: () => Promise<void>;
}

type CmsTab =
  | 'overview'
  | 'projects'
  | 'clients'
  | 'experiences'
  | 'skills'
  | 'blogs'
  | 'messages'
  | 'profile';

interface AuthInfo {
  uid: string;
  email: string;
  isAdmin: boolean;
  adminHint: string;
}

const EMPTY_PROJECT: Omit<Project, 'id'> = {
  title: '',
  description: '',
  platform: 'Website',
  tech: '',
  sector: 'DevOps',
  country: 'Indonesia',
  demo_url: '',
  image: '',
};

const EMPTY_CLIENT: Omit<Client, 'id'> = {
  name: '',
  country: 'Indonesia',
  category: 'Technology',
  description: '',
  logo: '',
};

const EMPTY_EXPERIENCE: Omit<Experience, 'id'> = {
  role: '',
  company: '',
  location: '',
  start_month: 'Jan',
  start_year: String(new Date().getFullYear()),
  end_month: '',
  end_year: '',
  is_present: true,
  description: '',
  tags: '',
};

const EMPTY_SKILL: Omit<Skill, 'id'> = {
  category: '',
  description: '',
  items: '',
  sort_order: 1,
};

const EMPTY_BLOG: Omit<Blog, 'id'> = {
  title: '',
  date: new Date().toISOString().slice(0, 10),
  category: 'Dev Ops',
  excerpt: '',
  url: '',
};

const inputCls =
  'w-full rounded-xl border-2 border-[#0B0B0F] bg-[#F4F4F8] px-3.5 py-2.5 text-sm font-medium text-[#0B0B0F] outline-none focus:ring-2 focus:ring-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]';

export function CmsPage({ lang, onPortfolioChanged }: CmsPageProps) {
  const t = getCopy(lang);
  const { showToast } = useToast();

  const [fbUser, setFbUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authInfo, setAuthInfo] = useState<AuthInfo | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<CmsTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Records
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [profileForm, setProfileForm] = useState<ProfileData | null>(null);
  const [profileDirty, setProfileDirty] = useState(false);

  // Active editor states (null = closed, 'new' = creating, or item id = editing)
  const [projEditId, setProjEditId] = useState<string | null>(null);
  const [projForm, setProjForm] = useState<Omit<Project, 'id'>>(EMPTY_PROJECT);

  const [clientEditId, setClientEditId] = useState<string | null>(null);
  const [clientForm, setClientForm] = useState<Omit<Client, 'id'>>(EMPTY_CLIENT);

  const [expEditId, setExpEditId] = useState<string | null>(null);
  const [expForm, setExpForm] = useState<Omit<Experience, 'id'>>(EMPTY_EXPERIENCE);

  const [skillEditId, setSkillEditId] = useState<string | null>(null);
  const [skillForm, setSkillForm] = useState<Omit<Skill, 'id'>>(EMPTY_SKILL);

  const [blogEditId, setBlogEditId] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState<Omit<Blog, 'id'>>(EMPTY_BLOG);

  // Subscribe to Firebase auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      setAuthReady(true);
      if (!user) {
        setAuthInfo(null);
        return;
      }
      setCheckingAuth(true);
      try {
        const res = await authFetch('/api/auth/me');
        if (!res.ok) throw new Error('Failed to verify session.');
        const json = (await res.json()) as AuthInfo;
        setAuthInfo(json);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Auth check failed.', 'error');
        setAuthInfo(null);
      } finally {
        setCheckingAuth(false);
      }
    });
    return () => unsub();
  }, [showToast]);

  const loadAllCmsData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [pRes, cRes, eRes, sRes, bRes, mRes, profRes] = await Promise.all([
        authFetch('/api/admin/projects'),
        authFetch('/api/admin/clients'),
        authFetch('/api/admin/experiences'),
        authFetch('/api/admin/skills'),
        authFetch('/api/admin/blogs'),
        authFetch('/api/admin/messages'),
        authFetch('/api/admin/profile'),
      ]);

      const [pJ, cJ, eJ, sJ, bJ, mJ, profJ] = await Promise.all([
        pRes.json(),
        cRes.json(),
        eRes.json(),
        sRes.json(),
        bRes.json(),
        mRes.json(),
        profRes.json(),
      ]);

      if (pRes.ok) setProjects(pJ.data || []);
      if (cRes.ok) setClients(cJ.data || []);
      if (eRes.ok) setExperiences(eJ.data || []);
      if (sRes.ok) setSkills(sJ.data || []);
      if (bRes.ok) setBlogs(bJ.data || []);
      if (mRes.ok) setMessages(mJ.data || []);
      if (profRes.ok) {
        setProfileForm(profJ.data || null);
        setProfileDirty(false);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load CMS records.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authInfo?.isAdmin) {
      void loadAllCmsData();
    }
  }, [authInfo?.isAdmin, loadAllCmsData]);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sign-in cancelled.', 'error');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setAuthInfo(null);
    setProfileDirty(false);
    showToast(lang === 'id' ? 'Berhasil keluar dari CMS.' : 'Signed out of CMS.', 'info');
  };

  const notifySync = async (msg: string) => {
    showToast(msg, 'success');
    await Promise.all([loadAllCmsData(), onPortfolioChanged()]);
  };

  // Generic CRUD helpers
  const saveProject = async (e?: FormEvent) => {
    e?.preventDefault();
    const isNew = projEditId === 'new';
    const url = isNew ? '/api/admin/projects' : `/api/admin/projects/${projEditId}`;
    const res = await authFetch(url, {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(projForm),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || 'Failed to save project.');
    setProjEditId(null);
    await notifySync(lang === 'id' ? 'Proyek disimpan!' : 'Project saved!');
  };

  const saveClient = async (e?: FormEvent) => {
    e?.preventDefault();
    const isNew = clientEditId === 'new';
    const url = isNew ? '/api/admin/clients' : `/api/admin/clients/${clientEditId}`;
    const res = await authFetch(url, {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(clientForm),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || 'Failed to save client.');
    setClientEditId(null);
    await notifySync(lang === 'id' ? 'Klien disimpan!' : 'Client saved!');
  };

  const saveExperience = async (e?: FormEvent) => {
    e?.preventDefault();
    const isNew = expEditId === 'new';
    const url = isNew ? '/api/admin/experiences' : `/api/admin/experiences/${expEditId}`;
    const res = await authFetch(url, {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(expForm),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || 'Failed to save experience.');
    setExpEditId(null);
    await notifySync(lang === 'id' ? 'Pengalaman disimpan!' : 'Experience saved!');
  };

  const toggleExperiencePresent = async (exp: Experience) => {
    try {
      const next = !exp.is_present;
      const res = await authFetch(`/api/admin/experiences/${exp.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          role: exp.role,
          company: exp.company,
          location: exp.location,
          start_month: exp.start_month,
          start_year: exp.start_year,
          end_month: next ? '' : exp.end_month || 'Dec',
          end_year: next ? '' : exp.end_year || String(new Date().getFullYear()),
          is_present: next,
          description: exp.description,
          tags: exp.tags,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Failed to toggle Present status.');
      await notifySync(
        next
          ? lang === 'id'
            ? 'Ditandai aktif (Present)!'
            : 'Marked as Present!'
          : lang === 'id'
            ? 'Status Present dinonaktifkan.'
            : 'Present status removed.',
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const saveSkill = async (e?: FormEvent) => {
    e?.preventDefault();
    const isNew = skillEditId === 'new';
    const url = isNew ? '/api/admin/skills' : `/api/admin/skills/${skillEditId}`;
    const res = await authFetch(url, {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(skillForm),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || 'Failed to save skill.');
    setSkillEditId(null);
    await notifySync(lang === 'id' ? 'Keahlian disimpan!' : 'Skill saved!');
  };

  const saveBlog = async (e?: FormEvent) => {
    e?.preventDefault();
    const isNew = blogEditId === 'new';
    const url = isNew ? '/api/admin/blogs' : `/api/admin/blogs/${blogEditId}`;
    const res = await authFetch(url, {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(blogForm),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || 'Failed to save blog post.');
    setBlogEditId(null);
    await notifySync(lang === 'id' ? 'Artikel disimpan!' : 'Blog post saved!');
  };

  const saveProfile = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!profileForm) return;
    const res = await authFetch('/api/admin/profile', {
      method: 'PUT',
      body: JSON.stringify(profileForm),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || 'Failed to save profile.');
    setProfileDirty(false);
    await notifySync(lang === 'id' ? 'Profil & aset 3D disimpan!' : 'Profile & 3D assets saved!');
  };

  const handleDelete = async (resource: string, id: string) => {
    try {
      const res = await authFetch(`/api/admin/${resource}/${id}`, { method: 'DELETE' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Failed to delete record.');
      setPendingDeleteId(null);
      await notifySync(lang === 'id' ? 'Data dihapus.' : 'Record deleted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const toggleMessageRead = async (msg: ContactMessage) => {
    try {
      const res = await authFetch(`/api/admin/messages/${msg.id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_read: !msg.is_read }),
      });
      if (!res.ok) throw new Error('Failed to update message status.');
      await loadAllCmsData();
      showToast(lang === 'id' ? 'Status pesan diperbarui.' : 'Message updated.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const hasAnyPendingForm =
    profileDirty ||
    projEditId !== null ||
    clientEditId !== null ||
    expEditId !== null ||
    skillEditId !== null ||
    blogEditId !== null;

  const handleSaveAll = async () => {
    setSavingAll(true);
    try {
      if (profileDirty && profileForm) {
        const res = await authFetch('/api/admin/profile', {
          method: 'PUT',
          body: JSON.stringify(profileForm),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error || 'Failed to save profile.');
        }
        setProfileDirty(false);
      }
      if (projEditId) await saveProject();
      if (clientEditId) await saveClient();
      if (expEditId) await saveExperience();
      if (skillEditId) await saveSkill();
      if (blogEditId) await saveBlog();
      await Promise.all([loadAllCmsData(), onPortfolioChanged()]);
      showToast(lang === 'id' ? 'Semua perubahan berhasil disimpan!' : 'All changes saved!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save all changes.', 'error');
    } finally {
      setSavingAll(false);
    }
  };

  const wrapFormSubmit = (fn: (e?: FormEvent) => Promise<void>) => async (e: FormEvent) => {
    try {
      await fn(e);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const unreadCount = messages.filter((m) => !m.is_read).length;

  // ---------- AUTH GATE STATES ----------
  if (!authReady || checkingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-5 py-16">
        <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white px-8 py-6 text-sm font-bold studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]">
          {t.common.loading}
        </div>
      </div>
    );
  }

  if (!fbUser || !authInfo) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center px-5 py-16">
        <div className="w-full max-w-md rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-8 text-center studio-shadow-lg dark:border-[#2D2D40] dark:bg-[#1B1B26]">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#0B0B0F] bg-[#B5FF3B] text-[#0B0B0F]">
            <LayoutDashboard className="h-8 w-8" />
          </div>
          <h1 className="font-display text-3xl font-extrabold">{t.cms.loginTitle}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4A4A5E] dark:text-[#A6A6BD]">
            {t.cms.loginDesc}
          </p>
          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleLogin}
            className="studio-btn glossy-sheen mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-6 py-3.5 text-sm font-extrabold text-[#0B0B0F] disabled:opacity-60"
          >
            <span>{signingIn ? t.cms.signingIn : t.cms.loginBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  if (!authInfo.isAdmin) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center px-5 py-16">
        <div className="w-full max-w-md rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-8 text-center studio-shadow-lg dark:border-[#2D2D40] dark:bg-[#1B1B26]">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#0B0B0F] bg-[#FFA6C9] text-[#0B0B0F]">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-extrabold">{t.cms.unauthorizedTitle}</h1>
          <p className="mt-3 text-sm text-[#4A4A5E] dark:text-[#A6A6BD]">
            {t.cms.unauthorizedDesc}
          </p>
          <p className="mt-2 font-mono text-sm font-bold text-[#7B2CBF] dark:text-[#B5FF3B]">
            {authInfo.adminHint}
          </p>
          <p className="mt-4 text-xs text-[#66667A]">Signed in as: {authInfo.email}</p>
          <button
            type="button"
            onClick={handleSignOut}
            className="studio-btn mt-6 inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-6 py-2.5 text-sm font-extrabold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
          >
            <LogOut className="h-4 w-4" />
            <span>{t.cms.signOut}</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------- AUTHORIZED CMS DASHBOARD ----------
  const tabDefs: { id: CmsTab; label: string; Icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: t.cms.tabs.overview, Icon: LayoutDashboard },
    { id: 'projects', label: t.cms.tabs.projects, Icon: FolderKanban, badge: projects.length },
    { id: 'clients', label: t.cms.tabs.clients, Icon: Users, badge: clients.length },
    { id: 'experiences', label: t.cms.tabs.experiences, Icon: Briefcase, badge: experiences.length },
    { id: 'skills', label: t.cms.tabs.skills, Icon: Wrench, badge: skills.length },
    { id: 'blogs', label: t.cms.tabs.blogs, Icon: FileText, badge: blogs.length },
    { id: 'messages', label: t.cms.tabs.messages, Icon: Inbox, badge: unreadCount },
    { id: 'profile', label: t.cms.tabs.profile, Icon: UserCircle2 },
  ];

  const renderDeleteButtons = (resource: string, id: string) => {
    if (pendingDeleteId === `${resource}:${id}`) {
      return (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleDelete(resource, id)}
            className="rounded-full border-2 border-[#0B0B0F] bg-[#FF6B6B] px-3 py-1 text-xs font-extrabold text-[#0B0B0F]"
          >
            {t.cms.confirmDelete}
          </button>
          <button
            type="button"
            onClick={() => setPendingDeleteId(null)}
            className="rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-2.5 py-1 text-xs font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
          >
            {t.cms.cancel}
          </button>
        </div>
      );
    }
    return (
      <button
        type="button"
        onClick={() => setPendingDeleteId(`${resource}:${id}`)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] text-[#0B0B0F] hover:bg-[#FF6B6B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8] dark:hover:bg-[#FF6B6B] dark:hover:text-[#0B0B0F]"
        aria-label={t.cms.delete}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    );
  };

  return (
    <div className="px-5 py-8 sm:px-8 lg:py-10">
      {/* Header Bar */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">{t.cms.title}</h1>
          <p className="mt-1 text-sm text-[#55556B] dark:text-[#A6A6BD]">
            {authInfo.email} · {hasAnyPendingForm ? t.cms.unsavedChanges : t.cms.allSaved}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={savingAll || !hasAnyPendingForm}
            onClick={handleSaveAll}
            className="studio-btn glossy-sheen inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F] disabled:opacity-45"
          >
            <Save className="h-4 w-4" />
            <span>{savingAll ? t.cms.saving : t.cms.saveAll}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-4 py-2.5 text-sm font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
          >
            <LogOut className="h-4 w-4" />
            <span>{t.cms.signOut}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-7 flex flex-wrap gap-2">
        {tabDefs.map((def) => {
          const active = tab === def.id;
          const Icon = def.Icon;
          return (
            <button
              key={def.id}
              type="button"
              onClick={() => setTab(def.id)}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'border-[#0B0B0F] bg-[#B5FF3B] text-[#0B0B0F] studio-shadow'
                  : 'border-[#0B0B0F]/20 bg-white text-[#0B0B0F] hover:border-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#D1D1E0]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{def.label}</span>
              {typeof def.badge === 'number' && def.badge > 0 && (
                <span className="font-mono tabular-nums opacity-80">({def.badge})</span>
              )}
            </button>
          );
        })}
      </div>

      {loadingData ? (
        <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-10 text-center text-sm font-bold dark:border-[#2D2D40] dark:bg-[#1B1B26]">
          {t.common.loading}
        </div>
      ) : (
        <>
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: t.cms.tabs.projects, count: projects.length, bg: 'bg-[#B5FF3B]', next: 'projects' as CmsTab },
                { label: t.cms.tabs.clients, count: clients.length, bg: 'bg-[#ABE7FF]', next: 'clients' as CmsTab },
                { label: t.cms.tabs.experiences, count: experiences.length, bg: 'bg-[#FFA6C9]', next: 'experiences' as CmsTab },
                { label: t.cms.tabs.messages, count: unreadCount, bg: 'bg-[#FF7A2F]', next: 'messages' as CmsTab },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setTab(stat.next)}
                  className={`studio-card-hover glossy-sheen rounded-3xl border-[3px] border-[#0B0B0F] p-6 text-left text-[#0B0B0F] studio-shadow ${stat.bg}`}
                >
                  <div className="font-display text-5xl font-extrabold tabular-nums">
                    {stat.count}
                  </div>
                  <div className="mt-2 text-sm font-extrabold">{stat.label}</div>
                </button>
              ))}
            </div>
          )}

          {/* PROJECTS TAB */}
          {tab === 'projects' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setProjEditId('new');
                    setProjForm(EMPTY_PROJECT);
                  }}
                  className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.cms.create}</span>
                </button>
              </div>

              {projEditId !== null && (
                <form
                  onSubmit={wrapFormSubmit(saveProject)}
                  className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-xl font-extrabold">
                      {projEditId === 'new' ? t.cms.create : t.cms.edit} Project
                    </h2>
                    <button type="button" onClick={() => setProjEditId(null)} className="p-1">
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold">Title</label>
                      <input
                        required
                        className={inputCls}
                        value={projForm.title}
                        onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Platform</label>
                      <select
                        className={inputCls}
                        value={projForm.platform}
                        onChange={(e) =>
                          setProjForm({ ...projForm, platform: e.target.value as Platform })
                        }
                      >
                        <option value="Website">Website</option>
                        <option value="Mobile">Mobile</option>
                        <option value="Desktop">Desktop</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Sector</label>
                      <input
                        required
                        className={inputCls}
                        value={projForm.sector}
                        onChange={(e) => setProjForm({ ...projForm, sector: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Country</label>
                      <input
                        required
                        className={inputCls}
                        value={projForm.country}
                        onChange={(e) => setProjForm({ ...projForm, country: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Tech Stack (comma separated)</label>
                      <input
                        className={inputCls}
                        value={projForm.tech}
                        onChange={(e) => setProjForm({ ...projForm, tech: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Demo / Repo URL</label>
                      <input
                        className={inputCls}
                        value={projForm.demo_url}
                        onChange={(e) => setProjForm({ ...projForm, demo_url: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Image URL (optional)</label>
                      <input
                        className={inputCls}
                        value={projForm.image}
                        onChange={(e) => setProjForm({ ...projForm, image: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Description</label>
                      <textarea
                        required
                        rows={3}
                        className={inputCls}
                        value={projForm.description}
                        onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setProjEditId(null)}
                      className="rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-5 py-2 text-sm font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                    >
                      {t.cms.cancel}
                    </button>
                    <button
                      type="submit"
                      className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2 text-sm font-extrabold text-[#0B0B0F]"
                    >
                      <Save className="h-4 w-4" />
                      <span>{t.cms.save}</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4">
                {projects.length === 0 ? (
                  <p className="text-sm text-[#55556B]">{t.cms.noItems}</p>
                ) : (
                  projects.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD]">
                          {p.sector} · {p.platform} · {p.country}
                        </div>
                        <h3 className="font-display text-lg font-extrabold">{p.title}</h3>
                        <p className="mt-1 line-clamp-1 text-sm text-[#4A4A5E] dark:text-[#B4B4C7]">
                          {p.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setProjEditId(p.id);
                            setProjForm({
                              title: p.title,
                              description: p.description,
                              platform: p.platform,
                              tech: p.tech,
                              sector: p.sector,
                              country: p.country,
                              demo_url: p.demo_url,
                              image: p.image,
                            });
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#ABE7FF] text-[#0B0B0F]"
                          aria-label={t.cms.edit}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {renderDeleteButtons('projects', p.id)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* CLIENTS TAB */}
          {tab === 'clients' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setClientEditId('new');
                    setClientForm(EMPTY_CLIENT);
                  }}
                  className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.cms.create}</span>
                </button>
              </div>

              {clientEditId !== null && (
                <form
                  onSubmit={wrapFormSubmit(saveClient)}
                  className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
                >
                  <h2 className="mb-4 font-display text-xl font-extrabold">
                    {clientEditId === 'new' ? t.cms.create : t.cms.edit} Client
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold">Name</label>
                      <input
                        required
                        className={inputCls}
                        value={clientForm.name}
                        onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Country</label>
                      <input
                        required
                        className={inputCls}
                        value={clientForm.country}
                        onChange={(e) => setClientForm({ ...clientForm, country: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Category</label>
                      <input
                        required
                        className={inputCls}
                        value={clientForm.category}
                        onChange={(e) => setClientForm({ ...clientForm, category: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Logo URL (optional)</label>
                      <input
                        className={inputCls}
                        value={clientForm.logo}
                        onChange={(e) => setClientForm({ ...clientForm, logo: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Description</label>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={clientForm.description}
                        onChange={(e) =>
                          setClientForm({ ...clientForm, description: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setClientEditId(null)}
                      className="rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-5 py-2 text-sm font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                    >
                      {t.cms.cancel}
                    </button>
                    <button
                      type="submit"
                      className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2 text-sm font-extrabold text-[#0B0B0F]"
                    >
                      <Save className="h-4 w-4" />
                      <span>{t.cms.save}</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {clients.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-4 rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD]">
                        {c.category} · {c.country}
                      </div>
                      <h3 className="font-display text-lg font-extrabold">{c.name}</h3>
                      <p className="mt-1 text-sm text-[#4A4A5E] dark:text-[#B4B4C7]">
                        {c.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setClientEditId(c.id);
                          setClientForm({
                            name: c.name,
                            country: c.country,
                            category: c.category,
                            description: c.description,
                            logo: c.logo,
                          });
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#ABE7FF] text-[#0B0B0F]"
                        aria-label={t.cms.edit}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {renderDeleteButtons('clients', c.id)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EXPERIENCES TAB (with quick Present toggle!) */}
          {tab === 'experiences' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setExpEditId('new');
                    setExpForm(EMPTY_EXPERIENCE);
                  }}
                  className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.cms.create}</span>
                </button>
              </div>

              {expEditId !== null && (
                <form
                  onSubmit={wrapFormSubmit(saveExperience)}
                  className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
                >
                  <h2 className="mb-4 font-display text-xl font-extrabold">
                    {expEditId === 'new' ? t.cms.create : t.cms.edit} Experience
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold">Role</label>
                      <input
                        required
                        className={inputCls}
                        value={expForm.role}
                        onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Company</label>
                      <input
                        required
                        className={inputCls}
                        value={expForm.company}
                        onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Location</label>
                      <input
                        className={inputCls}
                        value={expForm.location}
                        onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                      />
                    </div>
                    <div className="flex items-end pb-1">
                      <label className="inline-flex items-center gap-2.5 text-sm font-bold">
                        <input
                          type="checkbox"
                          className="h-5 w-5 accent-[#B5FF3B]"
                          checked={expForm.is_present}
                          onChange={(e) =>
                            setExpForm({ ...expForm, is_present: e.target.checked })
                          }
                        />
                        <span>{t.cms.presentToggle} (active role)</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold">Start Month</label>
                        <input
                          required
                          className={inputCls}
                          placeholder="Jan"
                          value={expForm.start_month}
                          onChange={(e) =>
                            setExpForm({ ...expForm, start_month: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold">Start Year</label>
                        <input
                          required
                          className={inputCls}
                          placeholder="2024"
                          value={expForm.start_year}
                          onChange={(e) =>
                            setExpForm({ ...expForm, start_year: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    {!expForm.is_present && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-bold">End Month</label>
                          <input
                            className={inputCls}
                            placeholder="Dec"
                            value={expForm.end_month}
                            onChange={(e) =>
                              setExpForm({ ...expForm, end_month: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold">End Year</label>
                          <input
                            className={inputCls}
                            placeholder="2025"
                            value={expForm.end_year}
                            onChange={(e) =>
                              setExpForm({ ...expForm, end_year: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Tags (comma separated)</label>
                      <input
                        className={inputCls}
                        value={expForm.tags}
                        onChange={(e) => setExpForm({ ...expForm, tags: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Description</label>
                      <textarea
                        required
                        rows={3}
                        className={inputCls}
                        value={expForm.description}
                        onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setExpEditId(null)}
                      className="rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-5 py-2 text-sm font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                    >
                      {t.cms.cancel}
                    </button>
                    <button
                      type="submit"
                      className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2 text-sm font-extrabold text-[#0B0B0F]"
                    >
                      <Save className="h-4 w-4" />
                      <span>{t.cms.save}</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4">
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD] tabular-nums">
                        {exp.start_month} {exp.start_year} –{' '}
                        {exp.is_present ? t.about.presentBadge : `${exp.end_month} ${exp.end_year}`}
                        {exp.location ? ` · ${exp.location}` : ''}
                      </div>
                      <h3 className="font-display text-lg font-extrabold">{exp.role}</h3>
                      <div className="text-sm font-bold text-[#7B2CBF] dark:text-[#B5FF3B]">
                        {exp.company}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleExperiencePresent(exp)}
                        className={`rounded-full border-2 border-[#0B0B0F] px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                          exp.is_present
                            ? 'bg-[#B5FF3B] text-[#0B0B0F]'
                            : 'bg-[#F4F4F8] text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#D1D1E0]'
                        }`}
                      >
                        {exp.is_present ? `✓ ${t.cms.presentToggle}` : t.cms.presentToggle}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExpEditId(exp.id);
                          setExpForm({
                            role: exp.role,
                            company: exp.company,
                            location: exp.location,
                            start_month: exp.start_month,
                            start_year: exp.start_year,
                            end_month: exp.end_month,
                            end_year: exp.end_year,
                            is_present: exp.is_present,
                            description: exp.description,
                            tags: exp.tags,
                          });
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#ABE7FF] text-[#0B0B0F]"
                        aria-label={t.cms.edit}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {renderDeleteButtons('experiences', exp.id)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SKILLS TAB */}
          {tab === 'skills' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSkillEditId('new');
                    setSkillForm({ ...EMPTY_SKILL, sort_order: skills.length + 1 });
                  }}
                  className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.cms.create}</span>
                </button>
              </div>

              {skillEditId !== null && (
                <form
                  onSubmit={wrapFormSubmit(saveSkill)}
                  className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
                >
                  <h2 className="mb-4 font-display text-xl font-extrabold">
                    {skillEditId === 'new' ? t.cms.create : t.cms.edit} Skill Group
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold">Category</label>
                      <input
                        required
                        className={inputCls}
                        value={skillForm.category}
                        onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Sort Order</label>
                      <input
                        type="number"
                        className={inputCls}
                        value={skillForm.sort_order}
                        onChange={(e) =>
                          setSkillForm({ ...skillForm, sort_order: Number(e.target.value) || 0 })
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Description</label>
                      <input
                        className={inputCls}
                        value={skillForm.description}
                        onChange={(e) =>
                          setSkillForm({ ...skillForm, description: e.target.value })
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Items (comma separated)</label>
                      <textarea
                        required
                        rows={2}
                        className={inputCls}
                        value={skillForm.items}
                        onChange={(e) => setSkillForm({ ...skillForm, items: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSkillEditId(null)}
                      className="rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-5 py-2 text-sm font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                    >
                      {t.cms.cancel}
                    </button>
                    <button
                      type="submit"
                      className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2 text-sm font-extrabold text-[#0B0B0F]"
                    >
                      <Save className="h-4 w-4" />
                      <span>{t.cms.save}</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                {skills.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col justify-between rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-[#55556B] dark:text-[#A6A6BD] tabular-nums">
                        Order #{s.sort_order}
                      </div>
                      <h3 className="mt-1 font-display text-lg font-extrabold">{s.category}</h3>
                      <p className="mt-1 text-xs text-[#4A4A5E] dark:text-[#B4B4C7]">
                        {s.description}
                      </p>
                      <p className="mt-3 font-mono text-xs">{s.items}</p>
                    </div>
                    <div className="mt-4 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSkillEditId(s.id);
                          setSkillForm({
                            category: s.category,
                            description: s.description,
                            items: s.items,
                            sort_order: s.sort_order,
                          });
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#ABE7FF] text-[#0B0B0F]"
                        aria-label={t.cms.edit}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {renderDeleteButtons('skills', s.id)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BLOGS TAB */}
          {tab === 'blogs' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setBlogEditId('new');
                    setBlogForm(EMPTY_BLOG);
                  }}
                  className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2.5 text-sm font-extrabold text-[#0B0B0F]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.cms.create}</span>
                </button>
              </div>

              {blogEditId !== null && (
                <form
                  onSubmit={wrapFormSubmit(saveBlog)}
                  className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26]"
                >
                  <h2 className="mb-4 font-display text-xl font-extrabold">
                    {blogEditId === 'new' ? t.cms.create : t.cms.edit} Blog Post
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Title</label>
                      <input
                        required
                        className={inputCls}
                        value={blogForm.title}
                        onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Date</label>
                      <input
                        required
                        type="date"
                        className={inputCls}
                        value={blogForm.date}
                        onChange={(e) => setBlogForm({ ...blogForm, date: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Category</label>
                      <input
                        required
                        className={inputCls}
                        value={blogForm.category}
                        onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">External URL</label>
                      <input
                        className={inputCls}
                        value={blogForm.url}
                        onChange={(e) => setBlogForm({ ...blogForm, url: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">Excerpt</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={blogForm.excerpt}
                        onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setBlogEditId(null)}
                      className="rounded-full border-2 border-[#0B0B0F] bg-[#F4F4F8] px-5 py-2 text-sm font-bold text-[#0B0B0F] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8]"
                    >
                      {t.cms.cancel}
                    </button>
                    <button
                      type="submit"
                      className="studio-btn inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-5 py-2 text-sm font-extrabold text-[#0B0B0F]"
                    >
                      <Save className="h-4 w-4" />
                      <span>{t.cms.save}</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4">
                {blogs.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-5 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#55556B] dark:text-[#A6A6BD] tabular-nums">
                        {b.category} · {b.date}
                      </div>
                      <h3 className="font-display text-lg font-extrabold">{b.title}</h3>
                      <p className="mt-1 line-clamp-1 text-sm text-[#4A4A5E] dark:text-[#B4B4C7]">
                        {b.excerpt}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBlogEditId(b.id);
                          setBlogForm({
                            title: b.title,
                            date: b.date,
                            category: b.category,
                            excerpt: b.excerpt,
                            url: b.url,
                          });
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#ABE7FF] text-[#0B0B0F]"
                        aria-label={t.cms.edit}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {renderDeleteButtons('blogs', b.id)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MESSAGES INBOX TAB */}
          {tab === 'messages' && (
            <div className="grid gap-4">
              {messages.length === 0 ? (
                <div className="rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-10 text-center text-sm font-semibold text-[#55556B] dark:border-[#2D2D40] dark:bg-[#1B1B26] dark:text-[#A6A6BD]">
                  {t.cms.noItems}
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-3xl border-[3px] border-[#0B0B0F] p-5 studio-shadow dark:border-[#2D2D40] ${
                      m.is_read
                        ? 'bg-white dark:bg-[#1B1B26]'
                        : 'bg-[#F0FFD1] text-[#0B0B0F] dark:bg-[#23291A] dark:text-[#F4F4F8]'
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <div className="text-xs font-semibold opacity-75 tabular-nums">
                          {m.is_read ? 'Read' : 'Unread'} ·{' '}
                          {new Date(m.created_at).toLocaleString()}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-extrabold">{m.name}</h3>
                        <a
                          href={`mailto:${m.email}`}
                          className="text-sm font-bold text-[#7B2CBF] hover:underline dark:text-[#B5FF3B]"
                        >
                          {m.email}
                        </a>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleMessageRead(m)}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0B0B0F] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0B0B0F] hover:bg-[#B5FF3B] dark:border-[#2D2D40] dark:bg-[#14141D] dark:text-[#F4F4F8] dark:hover:bg-[#B5FF3B] dark:hover:text-[#0B0B0F]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{m.is_read ? t.cms.markUnread : t.cms.markRead}</span>
                        </button>
                        {renderDeleteButtons('messages', m.id)}
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* PROFILE & 3D ASSETS TAB */}
          {tab === 'profile' && profileForm && (
            <form
              onSubmit={wrapFormSubmit(saveProfile)}
              className="space-y-6 rounded-3xl border-[3px] border-[#0B0B0F] bg-white p-6 studio-shadow dark:border-[#2D2D40] dark:bg-[#1B1B26] sm:p-8"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ['name', 'Full Name'],
                    ['roles', 'Rotating Roles (comma separated)'],
                    ['email', 'Contact Email'],
                    ['location', 'Location'],
                    ['availability', 'Availability Status'],
                    ['linkedin', 'LinkedIn URL'],
                    ['github', 'GitHub URL'],
                    ['researchgate', 'ResearchGate URL'],
                    ['cvCreative', 'Creative CV URL / Path'],
                    ['cvAts', 'ATS CV URL / Path'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="mb-1 block text-xs font-bold">{label}</label>
                    <input
                      className={inputCls}
                      value={profileForm[key] || ''}
                      onChange={(e) => {
                        setProfileForm({ ...profileForm, [key]: e.target.value });
                        setProfileDirty(true);
                      }}
                    />
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold">Bio (English)</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={profileForm.bioEn || ''}
                    onChange={(e) => {
                      setProfileForm({ ...profileForm, bioEn: e.target.value });
                      setProfileDirty(true);
                    }}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold">Bio (Bahasa Indonesia)</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={profileForm.bioId || ''}
                    onChange={(e) => {
                      setProfileForm({ ...profileForm, bioId: e.target.value });
                      setProfileDirty(true);
                    }}
                  />
                </div>
              </div>

              <div className="border-t-2 border-[#0B0B0F]/10 pt-6 dark:border-[#2D2D40]">
                <h2 className="font-display text-xl font-extrabold">3D Character Studio Assets</h2>
                <p className="mt-1 text-xs text-[#55556B] dark:text-[#A6A6BD]">{t.cms.dropHint}</p>

                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      ['heroPurpleUrl', 'Hero Mascot (Purple)', 'purple'],
                      ['charLimeUrl', 'Card 1: DevOps (Lime)', 'lime'],
                      ['charNovaUrl', 'Card 2: Marketer (Nova)', 'nova'],
                      ['charPixelUrl', 'Card 3: Finance (Pixel)', 'pixel'],
                    ] as const
                  ).map(([key, label, variant]) => (
                    <div
                      key={key}
                      className="rounded-2xl border-2 border-[#0B0B0F] bg-[#F4F4F8] p-4 dark:border-[#2D2D40] dark:bg-[#14141D]"
                    >
                      <StudioMascot
                        src={profileForm[key] || ''}
                        alt={label}
                        variant={variant}
                        className="mb-3 h-32 w-full"
                      />
                      <label className="mb-1 block text-xs font-bold">{label}</label>
                      <input
                        className={inputCls}
                        value={profileForm[key] || ''}
                        onChange={(e) => {
                          setProfileForm({ ...profileForm, [key]: e.target.value });
                          setProfileDirty(true);
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="studio-btn glossy-sheen inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0F] bg-[#B5FF3B] px-6 py-3 text-sm font-extrabold text-[#0B0B0F]"
                >
                  <Save className="h-4 w-4" />
                  <span>{t.cms.save}</span>
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
