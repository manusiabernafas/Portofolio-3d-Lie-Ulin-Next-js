-- =====================================================================
-- SKEMA DATABASE POSTGRESQL — PORTFOLIO & HEADLESS CMS (NEXT.JS)
-- Kompatibel dengan PostgreSQL 14+, Supabase, Neon, Railway, & Lokal
-- =====================================================================

-- Ekstensi opsional untuk UUID (jika ingin auto-generate UUID)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. TABEL PROFILE (KEY-VALUE)
CREATE TABLE IF NOT EXISTS profile (
  key VARCHAR(100) PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. TABEL PROJECTS
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  platform VARCHAR(40) NOT NULL DEFAULT 'Website' CHECK (platform IN ('Website', 'Mobile', 'Desktop')),
  tech TEXT NOT NULL DEFAULT '',
  sector VARCHAR(100) NOT NULL DEFAULT 'DevOps',
  country VARCHAR(100) NOT NULL DEFAULT 'Indonesia',
  demo_url TEXT DEFAULT '',
  image TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TABEL CLIENTS
CREATE TABLE IF NOT EXISTS clients (
  id VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name VARCHAR(150) NOT NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'Indonesia',
  category VARCHAR(100) NOT NULL DEFAULT 'Technology',
  description TEXT DEFAULT '',
  logo TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABEL EXPERIENCES
CREATE TABLE IF NOT EXISTS experiences (
  id VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  role VARCHAR(200) NOT NULL,
  company VARCHAR(200) NOT NULL,
  location VARCHAR(150) DEFAULT '',
  start_month VARCHAR(20) NOT NULL,
  start_year VARCHAR(10) NOT NULL,
  end_month VARCHAR(20) DEFAULT '',
  end_year VARCHAR(10) DEFAULT '',
  is_present BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT NOT NULL DEFAULT '',
  tags TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABEL SKILLS
CREATE TABLE IF NOT EXISTS skills (
  id VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  category VARCHAR(150) NOT NULL,
  description TEXT DEFAULT '',
  items TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. TABEL BLOGS
CREATE TABLE IF NOT EXISTS blogs (
  id VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title VARCHAR(250) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  category VARCHAR(100) NOT NULL DEFAULT 'Dev Ops',
  excerpt TEXT DEFAULT '',
  url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. TABEL MESSAGES (CONTACT INBOX)
CREATE TABLE IF NOT EXISTS messages (
  id VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEX UNTUK PERFORMA PENCARIAN & FILTER
CREATE INDEX IF NOT EXISTS idx_projects_sector ON projects (sector);
CREATE INDEX IF NOT EXISTS idx_projects_platform ON projects (platform);
CREATE INDEX IF NOT EXISTS idx_experiences_present ON experiences (is_present);
CREATE INDEX IF NOT EXISTS idx_blogs_date ON blogs (date DESC);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages (created_at DESC);

-- =====================================================================
-- SEED DATA AWAL (AMAN DIJALANKAN BERULANG KALI — ON CONFLICT DO NOTHING)
-- =====================================================================

INSERT INTO profile (key, value) VALUES
  ('name', 'M Lie Ulin Nuha'),
  ('roles', 'Dev Ops, Marketer 6.0, Finance Data Analyst'),
  ('email', 'liequenzoekamailani@gmail.com'),
  ('location', 'Jombang, East Java, Indonesia'),
  ('availability', 'Open to opportunities'),
  ('linkedin', 'https://www.linkedin.com/in/lie-ulin-nuha-607601320/'),
  ('github', 'https://github.com/manusiabernafas'),
  ('researchgate', 'https://www.researchgate.net/profile/Mlie-Nuha'),
  ('cvCreative', '/cv/cv-creative.pdf'),
  ('cvAts', '/cv/cv-ats.pdf'),
  ('heroPurpleUrl', '/images/hero-purple.png'),
  ('charLimeUrl', '/images/char-lime.png'),
  ('charNovaUrl', '/images/char-nova.png'),
  ('charPixelUrl', '/images/char-pixel.png'),
  ('bioEn', 'A multidisciplinary builder fusing DevOps automation, Marketer 6.0 human-centric AI growth, and Finance Data Analytics. I ship resilient cloud pipelines, high-converting funnels, and crystal-clear executive dashboards.'),
  ('bioId', 'Profesional multidisiplin yang memadukan otomatisasi DevOps, strategi AI human-centric Marketer 6.0, dan Analisis Data Keuangan. Saya membangun pipeline cloud yang tangguh, funnel pertumbuhan berkonversi tinggi, dan dashboard eksekutif yang tajam.')
ON CONFLICT (key) DO NOTHING;

INSERT INTO projects (id, title, description, platform, tech, sector, country, demo_url, image) VALUES
  ('p1', 'Cloud CI/CD Pipeline Hub', 'Zero-downtime Kubernetes & GitHub Actions deployment hub with automated rollback, Terraform IaC, and real-time Slack alerts.', 'Website', 'Docker, Kubernetes, Terraform', 'DevOps', 'Indonesia', 'https://github.com/manusiabernafas', 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=900&q=80'),
  ('p2', 'Marketer 6.0 CRM Engine', 'Internal omnichannel leads pipeline with automated WhatsApp follow-ups, AI lead scoring, and conversion attribution analytics.', 'Website', 'Next.js, Looker Studio, Python', 'Marketing', 'Indonesia', 'https://github.com/manusiabernafas', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80'),
  ('p3', 'FinPulse Cashflow BI', 'Real-time financial forecasting suite tracking EBITDA, burn rate, runway projections, and multi-entity reconciliation.', 'Desktop', 'SQL, Power BI, Python', 'Finance', 'Singapore', 'https://www.researchgate.net/profile/Mlie-Nuha', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80'),
  ('p4', 'Predictive Campaign Hub', 'AI-assisted omnichannel attribution dashboard combining behavioral segmentation with automated ad bidding rules.', 'Website', 'Python, BigQuery, GA4', 'Marketing', 'United Kingdom', 'https://github.com/manusiabernafas', 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=900&q=80'),
  ('p5', 'Serverless FinOps Monitor', 'Mobile-friendly cloud cost optimizer detecting idle EC2/GCP instances and cutting monthly infrastructure spend by 34%.', 'Mobile', 'AWS, Terraform, Prometheus', 'DevOps', 'Indonesia', 'https://github.com/manusiabernafas', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80'),
  ('p6', 'SME Credit Risk Scorer', 'Machine learning pipeline scoring working-capital loan risk using historical ledger transactions and cashflow volatility.', 'Desktop', 'Python, Scikit-Learn, SQL', 'Finance', 'Oman', 'https://www.researchgate.net/profile/Mlie-Nuha', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80')
ON CONFLICT (id) DO NOTHING;

INSERT INTO clients (id, name, country, category, description, logo) VALUES
  ('c1', 'Jersium', 'Poland', 'Marketplace', 'Online marketplace for custom sports jerseys and team apparel.', ''),
  ('c2', 'Tejarah', 'Oman', 'Marketplace', 'B2B marketplace platform connecting regional suppliers and buyers.', ''),
  ('c3', 'Mitrais', 'Indonesia', 'Technology', 'International software development and cloud engineering partner.', ''),
  ('c4', 'Bounche', 'Indonesia', 'Digital Agency', 'Performance marketing and digital growth acceleration agency.', ''),
  ('c5', 'SmartGenix', 'United Kingdom', 'SaaS', 'Smart mobility and connected automotive intelligence solutions.', ''),
  ('c6', 'FinCore ID', 'Indonesia', 'Finance', 'Automated reconciliation and corporate treasury reporting platform.', '')
ON CONFLICT (id) DO NOTHING;

INSERT INTO experiences (id, role, company, location, start_month, start_year, end_month, end_year, is_present, description, tags) VALUES
  ('exp1', 'DevOps & Cloud Automation Engineer', 'Mitra Digital Studio', 'Remote / Jombang', 'Jan', '2024', '', '', TRUE, 'Orchestrating containerized workloads, zero-downtime CI/CD pipelines, and FinOps cost governance across AWS and GCP.', 'Docker, Kubernetes, Terraform, CI/CD'),
  ('exp2', 'Marketer 6.0 & Growth Lead', 'Bounche Partner', 'Jakarta, ID', 'Jun', '2023', '', '', TRUE, 'Leading AI-assisted omnichannel attribution funnels, WhatsApp CRM automations, and conversion rate experiments.', 'GA4, BigQuery, Meta Ads, CRM'),
  ('exp3', 'Finance Data Analyst', 'Nusantara Capital Group', 'Surabaya, ID', 'Mar', '2022', 'Dec', '2023', FALSE, 'Designed automated cashflow forecasting, KPI dashboards, and monthly financial close pipelines using SQL & Python.', 'SQL, Python, Power BI, Forecasting')
ON CONFLICT (id) DO NOTHING;

INSERT INTO skills (id, category, description, items, sort_order) VALUES
  ('sk1', 'DevOps & Automation', 'Cloud infrastructure, CI/CD pipelines, and scalable container orchestration.', 'Docker, Kubernetes, Terraform, CI/CD, GitHub Actions, Linux, AWS, GCP, Prometheus', 1),
  ('sk2', 'Marketer 6.0', 'Human-centric AI campaigns, omnichannel funnels, and conversion tracking.', 'GA4, GTM, Looker Studio, Meta Ads, SEO/SEM, CRM Funnels, Growth Loops, AI Content', 2),
  ('sk3', 'Finance Data Analyst', 'Financial modeling, automated reconciliation, and executive BI dashboards.', 'SQL, Python, Power BI, Excel / Sheets, PostgreSQL, Forecasting, FinOps, BigQuery', 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO blogs (id, title, date, category, excerpt, url) VALUES
  ('b1', 'Building Zero-Downtime CI/CD with Terraform & Docker', '2026-11-12', 'Dev Ops', 'A practical blueprint for automating multi-stage cloud deployments with blue-green switching and instant rollbacks.', 'https://github.com/manusiabernafas'),
  ('b2', 'Marketer 6.0: Merging Human Empathy with Predictive AI', '2026-10-28', 'Marketer 6.0', 'Why hyper-personalization in the immersive web era requires clean first-party data pipelines and rapid experimentation.', 'https://www.linkedin.com/in/lie-ulin-nuha-607601320/'),
  ('b3', 'Automating Financial Reconciliation with SQL & Python', '2026-09-15', 'Finance Data', 'How lean finance teams save 20+ hours monthly by automating ledger variance checks directly in PostgreSQL.', 'https://www.researchgate.net/profile/Mlie-Nuha')
ON CONFLICT (id) DO NOTHING;