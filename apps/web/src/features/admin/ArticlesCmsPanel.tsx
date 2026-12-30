import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  FileText,
  Flame,
  History,
  Image as ImageIcon,
  List,
  Plus,
  Quote,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Video,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { Modal } from '../../components/common/Modal.js';
import { useToast } from '../../context/ToastContext.js';
import { CHENNAI_LOCALITIES, DEFAULT_SPORTS } from '@sports-ghuru/shared';

const SOURCE_PRESETS = ['Sports Ghuru Desk', 'News Ghuru', 'Amaze Times'];

const AREA_KEYWORDS: Array<{ name: string; kws: string[] }> = [
  { name: 'Anna Nagar', kws: ['anna nagar', 'அண்ணா நகர்'] },
  { name: 'Velachery', kws: ['velachery', 'வேளச்சேரி'] },
  { name: 'Adyar', kws: ['adyar', 'அடையாறு', 'besant nagar'] },
  { name: 'T. Nagar', kws: ['t. nagar', 't nagar', 'தி.நகர்', 'nungambakkam'] },
  { name: 'Mogappair', kws: ['mogappair', 'மொகப்பேர்'] },
  { name: 'Ambattur', kws: ['ambattur', 'அம்பத்தூர்'] },
  { name: 'OMR', kws: ['omr', 'perungudi', 'sholinganallur', 'பெருங்குடி'] },
  { name: 'Tambaram', kws: ['tambaram', 'தாம்பரம்'] },
  { name: 'Porur', kws: ['porur', 'போரூர்'] },
  { name: 'Guindy', kws: ['guindy', 'கிண்டி'] },
  { name: 'Mylapore', kws: ['mylapore', 'மயிலாப்பூர்'] },
  { name: 'Chepauk', kws: ['chepauk', 'சேப்பாக்கம்'] },
];

const SPORT_KEYWORDS: Array<{ name: string; kws: string[] }> = [
  { name: 'Cricket', kws: ['cricket', 'ipl', 'csk', 'tnca', 'கிரிக்கெட்', 'சிஎஸ்கே'] },
  { name: 'Kabaddi', kws: ['kabaddi', 'pkl', 'thalaivas', 'கபடி', 'தலைவாஸ்'] },
  { name: 'Football', kws: ['football', 'futsal', 'cfc', 'கால்பந்து'] },
  { name: 'Badminton', kws: ['badminton', 'bwf', 'பாட்மிண்டன்', 'பூப்பந்து'] },
  { name: 'Tennis', kws: ['tennis', 'atp', 'டென்னிஸ்'] },
  { name: 'Basketball', kws: ['basketball', 'கூடைப்பந்து'] },
  { name: 'Volleyball', kws: ['volleyball', 'வாலிபால்', 'கைப்பந்து'] },
  { name: 'Chess', kws: ['chess', 'fide', 'செஸ்', 'சதுரங்கம்'] },
  { name: 'Athletics', kws: ['athletics', 'marathon', 'தடகளம்', 'மாரத்தான்'] },
  { name: 'Hockey', kws: ['hockey', 'ஹாக்கி'] },
];

const ARTICLE_CATEGORIES = [
  'Match Report',
  'Tournament News',
  'Academy Spotlight',
  'Athlete Story',
  'Coaching Tips',
  'Announcements',
  'Women & Girls',
  'School/College',
];

const WORKFLOW_BADGE: Record<string, string> = {
  DRAFT: 'bg-slate-700/60 text-slate-200 border-slate-600',
  IN_REVIEW: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  SCHEDULED: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
  PUBLISHED: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  ARCHIVED: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
};

interface ArticlesCmsPanelProps {
  initialArticles: any[];
  onChanged: () => void;
}

export const ArticlesCmsPanel: React.FC<ArticlesCmsPanelProps> = ({ initialArticles, onChanged }) => {
  const toast = useToast();
  const [articles, setArticles] = useState<any[]>(initialArticles);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sportFilter, setSportFilter] = useState('ALL');
  const [authorFilter, setAuthorFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [datePreset, setDatePreset] = useState<'all' | 'today' | 'yesterday' | 'week'>('all');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [quickTab, setQuickTab] = useState<'ALL' | 'PUBLISHED' | 'BREAKING' | 'FEATURED' | 'IN_REVIEW' | 'DRAFT' | 'SCHEDULED' | 'ARCHIVED'>('ALL');
  const [editedOrders, setEditedOrders] = useState<Record<string, number>>({});
  const [savingOrders, setSavingOrders] = useState(false);
  const [autoTagging, setAutoTagging] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [quickDraft, setQuickDraft] = useState<{ title: string; category: string; isBreaking: boolean; isTrending: boolean }>({
    title: '',
    category: 'Match Report',
    isBreaking: false,
    isTrending: false,
  });

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<'write' | 'tamil' | 'placement' | 'seo' | 'preview' | 'revisions'>('write');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [autosaveLabel, setAutosaveLabel] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState({ viewsCount: 0, uniqueReadersCount: 0, sharesCount: 0 });
  const [linkOptions, setLinkOptions] = useState<{ matches: any[]; tournaments: any[]; athletes: any[]; academies: any[] }>({
    matches: [],
    tournaments: [],
    athletes: [],
    academies: [],
  });
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    subtitle: '',
    summary: '',
    content: '',
    sport: 'Cricket',
    category: 'Match Report',
    status: 'DRAFT',
    imageUrl: '',
    coverAlt: '',
    coverCredit: '',
    coverAspect: '16:9',
    authorName: 'Sports Ghuru Editorial Desk',
    authorRole: 'Senior Sports Correspondent',
    sourceAttribution: '',
    tagsText: '',
    sportTags: [] as string[],
    areaTags: [] as string[],
    linkedMatchId: '',
    linkedTournamentId: '',
    linkedAthleteId: '',
    linkedAcademyId: '',
    isBreaking: false,
    breakingExpiresAt: '',
    isFeatured: false,
    featuredOrder: 0,
    isTrending: false,
    trendingOverride: 'auto' as 'auto' | 'true' | 'false',
    scheduledAt: '',
    titleTa: '',
    subtitleTa: '',
    summaryTa: '',
    contentTa: '',
    tamilStatus: 'NONE',
    metaTitle: '',
    metaDescription: '',
    ogImageUrl: '',
    sitemapInclude: true,
  });

  useEffect(() => {
    setArticles(initialArticles);
  }, [initialArticles]);

  const loadFiltered = async () => {
    try {
      const p = new URLSearchParams();
      if (search.trim()) p.set('search', search.trim());
      if (statusFilter !== 'ALL') p.set('status', statusFilter);
      if (categoryFilter !== 'ALL') p.set('category', categoryFilter);
      if (sportFilter !== 'ALL') p.set('sport', sportFilter);
      if (authorFilter.trim()) p.set('author', authorFilter.trim());
      if (dateFrom) p.set('dateFrom', dateFrom);
      if (sortBy) p.set('sort', sortBy);
      const res = await api.get(`/admin/news?${p.toString()}`);
      if (res.data?.success) setArticles(res.data.data || []);
    } catch {
      // fallback to client filter
    }
  };

  useEffect(() => {
    const t = setTimeout(loadFiltered, 180);
    return () => clearTimeout(t);
  }, [search, statusFilter, categoryFilter, sportFilter, authorFilter, dateFrom, sortBy]);

  const openNewEditor = async () => {
    setEditingId(null);
    setEditorTab('write');
    setRevisions([]);
    setAutosaveLabel(null);
    setForm({
      title: '',
      slug: '',
      subtitle: '',
      summary: '',
      content: '',
      sport: 'Cricket',
      category: 'Match Report',
      status: 'DRAFT',
      imageUrl: '',
      coverAlt: '',
      coverCredit: '',
      coverAspect: '16:9',
      authorName: 'Sports Ghuru Editorial Desk',
      authorRole: 'Senior Sports Correspondent',
      sourceAttribution: '',
      tagsText: '',
      sportTags: ['Cricket'],
      areaTags: [],
      linkedMatchId: '',
      linkedTournamentId: '',
      linkedAthleteId: '',
      linkedAcademyId: '',
      isBreaking: false,
      breakingExpiresAt: '',
      isFeatured: false,
      featuredOrder: 0,
      isTrending: false,
      trendingOverride: 'auto',
      scheduledAt: '',
      titleTa: '',
      subtitleTa: '',
      summaryTa: '',
      contentTa: '',
      tamilStatus: 'NONE',
      metaTitle: '',
      metaDescription: '',
      ogImageUrl: '',
      sitemapInclude: true,
    });
    setAnalytics({ viewsCount: 0, uniqueReadersCount: 0, sharesCount: 0 });
    setEditorOpen(true);
    api.get('/admin/articles/link-options').then((r) => {
      if (r.data?.success) setLinkOptions(r.data.data);
    }).catch(() => {});
  };

  const openEditEditor = async (art: any) => {
    setEditingId(art.id);
    setEditorTab('write');
    setAutosaveLabel(null);
    setForm({
      title: art.title || '',
      slug: art.slug || '',
      subtitle: art.subtitle || '',
      summary: art.summary || '',
      content: art.content || '',
      sport: art.sport || 'Cricket',
      category: art.category || 'Match Report',
      status: art.status || 'PUBLISHED',
      imageUrl: art.imageUrl || '',
      coverAlt: art.coverAlt || '',
      coverCredit: art.coverCredit || '',
      coverAspect: art.coverCrop?.aspect || '16:9',
      authorName: art.authorName || 'Sports Ghuru Editorial Desk',
      authorRole: art.authorRole || 'Senior Sports Correspondent',
      sourceAttribution: art.sourceAttribution || '',
      tagsText: Array.isArray(art.tags) ? art.tags.join(', ') : '',
      sportTags: Array.isArray(art.sportTags) ? art.sportTags : [],
      areaTags: Array.isArray(art.areaTags) ? art.areaTags : [],
      linkedMatchId: art.linkedMatchId || '',
      linkedTournamentId: art.linkedTournamentId || '',
      linkedAthleteId: art.linkedAthleteId || '',
      linkedAcademyId: art.linkedAcademyId || '',
      isBreaking: Boolean(art.isBreaking),
      breakingExpiresAt: art.breakingExpiresAt ? String(art.breakingExpiresAt).slice(0, 16) : '',
      isFeatured: Boolean(art.isFeatured),
      featuredOrder: Number(art.featuredOrder || 0),
      isTrending: Boolean(art.isTrending),
      trendingOverride: art.trendingOverride === true ? 'true' : art.trendingOverride === false ? 'false' : 'auto',
      scheduledAt: art.scheduledAt ? String(art.scheduledAt).slice(0, 16) : '',
      titleTa: art.titleTa || '',
      subtitleTa: art.subtitleTa || '',
      summaryTa: art.summaryTa || '',
      contentTa: art.contentTa || '',
      tamilStatus: art.tamilStatus || 'NONE',
      metaTitle: art.metaTitle || '',
      metaDescription: art.metaDescription || '',
      ogImageUrl: art.ogImageUrl || '',
      sitemapInclude: art.sitemapInclude !== false,
    });
    setAnalytics({
      viewsCount: Number(art.viewsCount || 0),
      uniqueReadersCount: Number(art.uniqueReadersCount || 0),
      sharesCount: Number(art.sharesCount || 0),
    });
    setEditorOpen(true);
    Promise.all([
      api.get(`/admin/news/${art.id}/revisions`).catch(() => null),
      api.get('/admin/articles/link-options').catch(() => null),
    ]).then(([revRes, optRes]) => {
      if (revRes?.data?.success) setRevisions(revRes.data.data || []);
      if (optRes?.data?.success) setLinkOptions(optRes.data.data);
    });
  };

  // Autosave every 15s when editing an existing article
  useEffect(() => {
    if (!editorOpen || !editingId) return;
    const timer = setInterval(async () => {
      if (!form.title.trim()) return;
      try {
        await api.patch(`/admin/news/${editingId}`, {
          ...buildPayload(),
          isAutosave: true,
        });
        setAutosaveLabel(`Autosaved at ${new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })}`);
      } catch {
        // silent autosave
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [editorOpen, editingId, form]);

  const buildPayload = () => ({
    title: form.title.trim(),
    slug: form.slug.trim() || undefined,
    subtitle: form.subtitle.trim() || null,
    summary: form.summary.trim(),
    content: form.content,
    sport: form.sport,
    category: form.category,
    status: form.status,
    imageUrl: form.imageUrl.trim(),
    coverAlt: form.coverAlt.trim() || null,
    coverCredit: form.coverCredit.trim() || null,
    coverCrop: { aspect: form.coverAspect },
    authorName: form.authorName.trim(),
    authorRole: form.authorRole.trim(),
    sourceAttribution: form.sourceAttribution.trim() || null,
    tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
    sportTags: form.sportTags,
    areaTags: form.areaTags,
    linkedMatchId: form.linkedMatchId || null,
    linkedTournamentId: form.linkedTournamentId || null,
    linkedAthleteId: form.linkedAthleteId || null,
    linkedAcademyId: form.linkedAcademyId || null,
    isBreaking: form.isBreaking,
    breakingExpiresAt: form.breakingExpiresAt ? new Date(`${form.breakingExpiresAt}:00+05:30`).toISOString() : null,
    isFeatured: form.isFeatured,
    featuredOrder: Number(form.featuredOrder || 0),
    isTrending: form.isTrending,
    trendingOverride: form.trendingOverride === 'true' ? true : form.trendingOverride === 'false' ? false : null,
    scheduledAt: form.scheduledAt ? new Date(`${form.scheduledAt}:00+05:30`).toISOString() : null,
    titleTa: form.titleTa.trim() || null,
    subtitleTa: form.subtitleTa.trim() || null,
    summaryTa: form.summaryTa.trim() || null,
    contentTa: form.contentTa || null,
    tamilStatus: form.tamilStatus,
    metaTitle: form.metaTitle.trim() || null,
    metaDescription: form.metaDescription.trim() || null,
    ogImageUrl: form.ogImageUrl.trim() || null,
    sitemapInclude: form.sitemapInclude,
  });

  const checklist = useMemo(() => {
    const tagsCount = form.tagsText.split(',').map((t) => t.trim()).filter(Boolean).length + form.sportTags.length;
    return [
      { label: 'Headline & Summary/Body', ok: form.title.trim().length >= 5 && (form.content.trim().length >= 20 || form.summary.trim().length >= 10) },
      { label: 'Cover Image + Alt Text', ok: Boolean(form.imageUrl.trim() && form.coverAlt.trim()) },
      { label: 'Category Selected', ok: Boolean(form.category) },
      { label: 'At least 1 Sport/Free Tag', ok: tagsCount > 0 },
    ];
  }, [form]);

  const insertSnippet = (snippet: string) => {
    const el = bodyRef.current;
    if (!el) {
      setForm((prev) => ({ ...prev, content: `${prev.content}\n${snippet}` }));
      return;
    }
    const start = el.selectionStart ?? form.content.length;
    const end = el.selectionEnd ?? form.content.length;
    const next = form.content.slice(0, start) + snippet + form.content.slice(end);
    setForm((prev) => ({ ...prev, content: next }));
  };

  const handleSaveArticle = async (targetStatus?: string) => {
    setSaving(true);
    try {
      const payload = buildPayload();
      if (targetStatus) payload.status = targetStatus;
      if (editingId) {
        const res = await api.patch(`/admin/news/${editingId}`, payload);
        if (res.data?.success) {
          toast.success(targetStatus === 'PUBLISHED' ? 'Article published!' : 'Article updated!');
          setEditorOpen(false);
          loadFiltered();
          onChanged();
        }
      } else {
        const res = await api.post('/admin/news', payload);
        if (res.data?.success) {
          toast.success('Article created!');
          setEditorOpen(false);
          loadFiltered();
          onChanged();
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to save article');
    } finally {
      setSaving(false);
    }
  };

  const handleWorkflow = async (id: string, status: string) => {
    try {
      const res = await api.patch(`/admin/news/${id}/workflow`, { status });
      if (res.data?.success) {
        toast.success(`Article moved to ${status}`);
        loadFiltered();
        onChanged();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Workflow transition failed');
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await api.post(`/admin/news/${id}/duplicate`);
      toast.success('Article duplicated as Draft');
      loadFiltered();
      onChanged();
    } catch {
      toast.error('Failed to duplicate article');
    }
  };

  const handleBulk = async (action: 'PUBLISH' | 'ARCHIVE' | 'DELETE') => {
    if (selectedIds.length === 0) return;
    if (action === 'DELETE' && !window.confirm(`Permanently delete ${selectedIds.length} selected article(s)?`)) return;
    try {
      await api.post('/admin/news/bulk', { ids: selectedIds, action });
      toast.success(`Bulk ${action.toLowerCase()} completed`);
      setSelectedIds([]);
      loadFiltered();
      onChanged();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Bulk action failed');
    }
  };

  const handleRestoreRevision = async (revId: string) => {
    if (!editingId) return;
    try {
      const res = await api.post(`/admin/news/${editingId}/revisions/${revId}/restore`);
      if (res.data?.success) {
        const a = res.data.data;
        setForm((prev) => ({
          ...prev,
          title: a.title,
          subtitle: a.subtitle || '',
          summary: a.summary || '',
          content: a.content || '',
          category: a.category,
          sport: a.sport,
          status: a.status,
        }));
        const revRes = await api.get(`/admin/news/${editingId}/revisions`);
        if (revRes.data?.success) setRevisions(revRes.data.data || []);
        toast.success('Revision restored!');
        loadFiltered();
        onChanged();
      }
    } catch {
      toast.error('Could not restore revision');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadFiltered();
    setRefreshing(false);
  };

  const handleToggleFlag = async (art: any, field: 'isBreaking' | 'isTrending' | 'isFeatured') => {
    const nextVal = !art[field];
    try {
      await api.patch(`/admin/news/${art.id}`, { [field]: nextVal });
      setArticles((prev) => prev.map((a) => (a.id === art.id ? { ...a, [field]: nextVal } : a)));
      toast.success(`${field === 'isBreaking' ? 'Breaking' : field === 'isTrending' ? 'Trending' : 'Featured'} ${nextVal ? 'enabled' : 'removed'}`);
      onChanged();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to update flag');
    }
  };

  const handleSaveOrders = async () => {
    const entries = Object.entries(editedOrders);
    if (entries.length === 0) return;
    setSavingOrders(true);
    try {
      const items = entries.map(([id, featuredOrder]) => {
        const art = articles.find((a) => a.id === id);
        return {
          id,
          isFeatured: art ? Boolean(art.isFeatured) || Number(featuredOrder) > 0 : true,
          featuredOrder: Number(featuredOrder) || 0,
        };
      });
      await api.patch('/admin/news/featured-order', { items });
      toast.success(`Saved display order for ${items.length} article(s)`);
      setEditedOrders({});
      await loadFiltered();
      onChanged();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to save order');
    } finally {
      setSavingOrders(false);
    }
  };

  const handleAutoTagAreas = async () => {
    setAutoTagging(true);
    let updated = 0;
    try {
      for (const art of articles) {
        const hay = `${art.title || ''} ${art.summary || ''} ${art.content || ''}`.toLowerCase();
        const existingAreas: string[] = Array.isArray(art.areaTags) ? art.areaTags : [];
        const existingSports: string[] = Array.isArray(art.sportTags) ? art.sportTags : [];
        const matchedAreas = AREA_KEYWORDS.filter((x) => x.kws.some((k) => hay.includes(k))).map((x) => x.name);
        const matchedSports = SPORT_KEYWORDS.filter((x) => x.kws.some((k) => hay.includes(k))).map((x) => x.name);
        const nextAreas = Array.from(new Set([...existingAreas, ...matchedAreas]));
        const nextSports = Array.from(new Set([...existingSports, ...matchedSports]));
        if (nextAreas.length > existingAreas.length || nextSports.length > existingSports.length) {
          await api.patch(`/admin/news/${art.id}`, { areaTags: nextAreas, sportTags: nextSports });
          updated++;
        }
      }
      toast.success(updated > 0 ? `Auto-tagged ${updated} article(s) with areas & sports` : 'All articles already tagged');
      if (updated > 0) {
        await loadFiltered();
        onChanged();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Auto-tag failed');
    } finally {
      setAutoTagging(false);
    }
  };

  const kpis = useMemo(() => {
    const total = articles.length;
    const published = articles.filter((a) => (a.status || 'PUBLISHED') === 'PUBLISHED').length;
    const reviewDraft = articles.filter((a) => a.status === 'DRAFT' || a.status === 'IN_REVIEW').length;
    const breaking = articles.filter((a) => Boolean(a.isBreaking)).length;
    const featured = articles.filter((a) => Boolean(a.isFeatured)).length;
    const scheduled = articles.filter((a) => a.status === 'SCHEDULED').length;
    const archived = articles.filter((a) => a.status === 'ARCHIVED').length;
    const draft = articles.filter((a) => a.status === 'DRAFT').length;
    const inReview = articles.filter((a) => a.status === 'IN_REVIEW').length;
    const views = articles.reduce((sum, a) => sum + Number(a.viewsCount || 0), 0);
    return { total, published, reviewDraft, breaking, featured, scheduled, archived, draft, inReview, views };
  }, [articles]);

  const applyDatePreset = (preset: 'all' | 'today' | 'yesterday' | 'week') => {
    setDatePreset(preset);
    if (preset === 'all') {
      setDateFrom('');
      return;
    }
    const now = new Date();
    if (preset === 'yesterday') now.setDate(now.getDate() - 1);
    if (preset === 'week') now.setDate(now.getDate() - 7);
    setDateFrom(now.toISOString().split('T')[0]);
  };

  const visibleArticles = useMemo(() => {
    const list = articles.filter((a) => {
      if (quickTab === 'PUBLISHED' && (a.status || 'PUBLISHED') !== 'PUBLISHED') return false;
      if (quickTab === 'BREAKING' && !a.isBreaking) return false;
      if (quickTab === 'FEATURED' && !a.isFeatured) return false;
      if (quickTab === 'IN_REVIEW' && a.status !== 'IN_REVIEW') return false;
      if (quickTab === 'DRAFT' && a.status !== 'DRAFT') return false;
      if (quickTab === 'SCHEDULED' && a.status !== 'SCHEDULED') return false;
      if (quickTab === 'ARCHIVED' && a.status !== 'ARCHIVED') return false;
      if (sourceFilter !== 'ALL') {
        const src = String(a.sourceAttribution || 'Sports Ghuru Desk').toLowerCase();
        if (!src.includes(sourceFilter.toLowerCase())) return false;
      }
      return true;
    });
    if (sortBy === 'order') {
      return [...list].sort((a, b) => Number(b.featuredOrder || 0) - Number(a.featuredOrder || 0));
    }
    return list;
  }, [articles, quickTab, sourceFilter, sortBy]);

  const allVisibleSelected =
    visibleArticles.length > 0 && visibleArticles.every((a) => selectedIds.includes(a.id));

  return (
    <div className="space-y-4">
      {/* Header & Power Actions (Amaze Times-style Newsroom Controls) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#10B981]" /> Newsroom CMS Control Centre
          </h2>
          <p className="text-xs text-slate-400">
            Manual Sports Ghuru Desk, News Ghuru &amp; Amaze Times workflow — fast toggles, order control, auto-tagging &amp; revisions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={handleAutoTagAreas}
            disabled={autoTagging}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs inline-flex items-center gap-1.5"
            title="Auto-tag articles with Chennai areas and EN/TA sports keywords"
          >
            <Sparkles className={`w-3.5 h-3.5 ${autoTagging ? 'animate-spin' : ''}`} />
            {autoTagging ? 'Tagging…' : 'Auto-Tag Areas'}
          </button>
          {Object.keys(editedOrders).length > 0 && (
            <button
              type="button"
              onClick={handleSaveOrders}
              disabled={savingOrders}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {savingOrders ? 'Saving…' : `Save Order (${Object.keys(editedOrders).length})`}
            </button>
          )}
          <button
            type="button"
            onClick={openNewEditor}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 shadow-lg"
          >
            <Plus className="w-4 h-4" /> New Article
          </button>
        </div>
      </div>

      {/* Live Newsroom KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          { label: 'Total', value: kpis.total, cls: 'border-slate-700 text-white' },
          { label: 'Published', value: kpis.published, cls: 'border-emerald-500/40 text-emerald-300' },
          { label: 'Draft / Review', value: kpis.reviewDraft, cls: 'border-amber-500/40 text-amber-300' },
          { label: 'Breaking Now', value: kpis.breaking, cls: 'border-red-500/40 text-red-300' },
          { label: 'Featured', value: kpis.featured, cls: 'border-blue-500/40 text-blue-300' },
          { label: 'Total Views', value: kpis.views.toLocaleString('en-IN'), cls: 'border-cyan-500/40 text-cyan-300' },
        ].map((tile) => (
          <div key={tile.label} className={`bg-slate-900 border ${tile.cls} rounded-xl px-3 py-2.5`}>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{tile.label}</div>
            <div className="text-lg font-black tabular-nums mt-0.5">{tile.value}</div>
          </div>
        ))}
      </div>

      {/* Quick Status Tabs (Live Counts) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {([
          ['ALL', `All (${kpis.total})`],
          ['PUBLISHED', `Published (${kpis.published})`],
          ['BREAKING', `Breaking (${kpis.breaking})`],
          ['FEATURED', `Featured (${kpis.featured})`],
          ['IN_REVIEW', `In Review (${kpis.inReview})`],
          ['DRAFT', `Draft (${kpis.draft})`],
          ['SCHEDULED', `Scheduled (${kpis.scheduled})`],
          ['ARCHIVED', `Archived (${kpis.archived})`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setQuickTab(key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-colors ${
              quickTab === key
                ? 'bg-[#10B981] text-slate-950 border-emerald-400 font-black'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filters, Date Chips, Source Filter & Sort */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4 space-y-2.5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search headline, dek, author..."
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-slate-950 border border-slate-800 text-white"
            />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="min-h-[40px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-white">
            <option value="ALL">All Categories</option>
            {ARTICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sportFilter} onChange={(e) => setSportFilter(e.target.value)} className="min-h-[40px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-white">
            <option value="ALL">All Sports</option>
            {DEFAULT_SPORTS.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
          <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="min-h-[40px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-white">
            <option value="ALL">All Sources</option>
            {SOURCE_PRESETS.map((src) => <option key={src} value={src}>{src}</option>)}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="min-h-[40px] px-3 rounded-xl bg-slate-950 border border-slate-800 text-white">
            <option value="newest">Sort: Newest</option>
            <option value="order">Sort: Display Order</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="views">Sort: Most Viewed</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              ['all', 'All Dates'],
              ['today', 'Today'],
              ['yesterday', 'Yesterday'],
              ['week', 'Last 7 Days'],
            ] as const).map(([p, lbl]) => (
              <button
                key={p}
                type="button"
                onClick={() => applyDatePreset(p)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                  datePreset === p
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDatePreset('all');
                setDateFrom(e.target.value);
              }}
              className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-[11px]"
            />
            <input
              type="text"
              value={authorFilter}
              onChange={(e) => setAuthorFilter(e.target.value)}
              placeholder="Author..."
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-[11px] w-32"
            />
          </div>

          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={(e) =>
                setSelectedIds(e.target.checked ? visibleArticles.map((a) => a.id) : [])
              }
              className="w-3.5 h-3.5 accent-[#10B981]"
            />
            Select All Visible ({visibleArticles.length})
          </label>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-[#064E3B] border border-[#10B981]/50 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-black text-[#A3E635]">{selectedIds.length} article(s) selected</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => handleBulk('PUBLISH')} className="px-3 py-1.5 rounded-lg bg-[#10B981] text-slate-950 font-black">Bulk Publish</button>
            <button type="button" onClick={() => handleBulk('ARCHIVE')} className="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-bold">Bulk Archive</button>
            <button type="button" onClick={() => handleBulk('DELETE')} className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold">Bulk Delete</button>
          </div>
        </div>
      )}

      {/* Articles List (Card-responsive on 360px, rich row on desktop) */}
      <div className="space-y-3">
        {visibleArticles.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
            No articles match the current tab/filters. Click <strong className="text-white">New Article</strong> to add one.
          </div>
        ) : visibleArticles.map((art) => {
          const isChecked = selectedIds.includes(art.id);
          const isQuick = quickEditId === art.id;
          const orderVal = editedOrders[art.id] !== undefined ? editedOrders[art.id] : Number(art.featuredOrder || 0);
          return (
            <div key={art.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) =>
                      setSelectedIds((prev) =>
                        e.target.checked ? [...prev, art.id] : prev.filter((x) => x !== art.id)
                      )
                    }
                    className="mt-1.5 w-4 h-4 accent-[#10B981]"
                    aria-label={`Select ${art.title}`}
                  />
                  <img
                    src={art.imageUrl}
                    alt={art.coverAlt || art.title}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                    className="w-16 h-12 rounded-xl object-cover bg-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${WORKFLOW_BADGE[art.status || 'PUBLISHED'] || WORKFLOW_BADGE.PUBLISHED}`}>
                        {art.status || 'PUBLISHED'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                        {art.sport} • {art.category}
                      </span>
                      {art.sourceAttribution && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          {art.sourceAttribution}
                        </span>
                      )}
                      {art.tamilStatus === 'APPROVED' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-300">தமிழ்</span>
                      )}
                    </div>
                    <h3 className="text-sm font-black text-white truncate">{art.title}</h3>
                    <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-3 mt-0.5">
                      <span>By {art.authorName}</span>
                      <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {art.readTimeMinutes || 3} min</span>
                      <span className="inline-flex items-center gap-1"><Eye className="w-3 h-3" /> {art.viewsCount ?? 0} views</span>
                      <span>v{art._count?.revisions ?? 1}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {/* Inline Order Box */}
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800" title="Featured display order (higher appears first)">
                    <span className="text-[10px] font-bold text-slate-500">#</span>
                    <input
                      type="number"
                      min={0}
                      max={999}
                      value={orderVal}
                      onChange={(e) =>
                        setEditedOrders((prev) => ({ ...prev, [art.id]: Number(e.target.value) || 0 }))
                      }
                      className="w-10 bg-transparent text-xs font-bold text-white text-center outline-none"
                    />
                  </div>
                  {/* 1-Click Inline Breaking / Featured / Trending Pills */}
                  <button
                    type="button"
                    onClick={() => handleToggleFlag(art, 'isBreaking')}
                    title="Toggle Breaking News"
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-black border transition-colors ${
                      art.isBreaking ? 'bg-red-600 text-white border-red-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    <Flame className="w-3 h-3 inline mr-0.5" /> BREAK
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFlag(art, 'isFeatured')}
                    title="Toggle Featured"
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-black border transition-colors ${
                      art.isFeatured ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    <Star className="w-3 h-3 inline mr-0.5" /> FEAT
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFlag(art, 'isTrending')}
                    title="Toggle Trending"
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-black border transition-colors ${
                      art.isTrending ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    <TrendingUp className="w-3 h-3 inline mr-0.5" /> TREND
                  </button>
                  <button type="button" onClick={() => openEditEditor(art)} className="px-2.5 py-1.5 rounded-lg bg-[#064E3B] text-[#A3E635] text-xs font-bold inline-flex items-center gap-1">
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickEditId(isQuick ? null : art.id);
                      setQuickDraft({
                        title: art.title,
                        category: art.category,
                        isBreaking: Boolean(art.isBreaking),
                        isTrending: Boolean(art.isTrending),
                      });
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold"
                  >
                    Quick Edit
                  </button>
                  <button type="button" onClick={() => handleDuplicate(art.id)} title="Duplicate" className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {art.status === 'DRAFT' && (
                    <button type="button" onClick={() => handleWorkflow(art.id, 'IN_REVIEW')} className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold inline-flex items-center gap-1">
                      <Send className="w-3 h-3" /> Review
                    </button>
                  )}
                  {art.status !== 'PUBLISHED' && (
                    <button type="button" onClick={() => handleWorkflow(art.id, 'PUBLISHED')} className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Publish
                    </button>
                  )}
                  {art.status !== 'ARCHIVED' && (
                    <button type="button" onClick={() => handleWorkflow(art.id, 'ARCHIVED')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold inline-flex items-center gap-1">
                      <Archive className="w-3 h-3" /> Archive
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete "${art.title}"?`)) return;
                      await api.delete(`/admin/news/${art.id}`);
                      loadFiltered();
                      onChanged();
                    }}
                    title="Delete"
                    className="p-1.5 rounded-lg bg-red-500/15 text-red-300 hover:bg-red-500/25"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {isQuick && (
                <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs items-center">
                  <input
                    type="text"
                    value={quickDraft.title}
                    onChange={(e) => setQuickDraft({ ...quickDraft, title: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                  <select
                    value={quickDraft.category}
                    onChange={(e) => setQuickDraft({ ...quickDraft, category: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    {ARTICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQuickDraft((d) => ({ ...d, isBreaking: !d.isBreaking }))}
                      className={`px-2 py-1.5 rounded-lg font-bold ${quickDraft.isBreaking ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                    >
                      <Flame className="w-3.5 h-3.5 inline" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDraft((d) => ({ ...d, isTrending: !d.isTrending }))}
                      className={`px-2 py-1.5 rounded-lg font-bold ${quickDraft.isTrending ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
                    >
                      <TrendingUp className="w-3.5 h-3.5 inline" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.patch(`/admin/news/${art.id}`, quickDraft);
                        setQuickEditId(null);
                        toast.success('Quick edit saved');
                        loadFiltered();
                        onChanged();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#10B981] text-slate-950 font-black"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Rich Editor Modal */}
      <Modal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? 'Edit Article' : 'Create Article'}
        subtitle={autosaveLabel || 'Draft → In Review → Published → Archived'}
        maxWidth="2xl"
      >
        <div className="space-y-4 text-xs">
          {/* Sub-tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setEditorTab('write')} className={`px-3 py-1.5 rounded-lg font-bold ${editorTab === 'write' ? 'bg-[#064E3B] text-[#A3E635]' : 'bg-slate-800 text-slate-300'}`}>
                Editor
              </button>
              <button type="button" onClick={() => setEditorTab('tamil')} className={`px-3 py-1.5 rounded-lg font-bold ${editorTab === 'tamil' ? 'bg-[#064E3B] text-[#A3E635]' : 'bg-slate-800 text-slate-300'}`}>
                தமிழ் Translation
              </button>
              <button type="button" onClick={() => setEditorTab('placement')} className={`px-3 py-1.5 rounded-lg font-bold ${editorTab === 'placement' ? 'bg-[#064E3B] text-[#A3E635]' : 'bg-slate-800 text-slate-300'}`}>
                Schedule &amp; Pin
              </button>
              <button type="button" onClick={() => setEditorTab('seo')} className={`px-3 py-1.5 rounded-lg font-bold ${editorTab === 'seo' ? 'bg-[#064E3B] text-[#A3E635]' : 'bg-slate-800 text-slate-300'}`}>
                SEO, Share &amp; Stats
              </button>
              <button type="button" onClick={() => setEditorTab('preview')} className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 ${editorTab === 'preview' ? 'bg-[#064E3B] text-[#A3E635]' : 'bg-slate-800 text-slate-300'}`}>
                <Smartphone className="w-3.5 h-3.5" /> 360px Preview
              </button>
              {editingId && (
                <button type="button" onClick={() => setEditorTab('revisions')} className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 ${editorTab === 'revisions' ? 'bg-[#064E3B] text-[#A3E635]' : 'bg-slate-800 text-slate-300'}`}>
                  <History className="w-3.5 h-3.5" /> Revisions ({revisions.length})
                </button>
              )}
            </div>
            <span className="text-[11px] text-slate-400">Status: <strong className="text-white">{form.status}</strong></span>
          </div>

          {editorTab === 'write' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Headline *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Slug</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="auto-generated-from-title"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Subtitle / Dek</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="One-line editorial hook below the headline"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Category *</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white">
                    {ARTICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Primary Sport *</label>
                  <select value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white">
                    {DEFAULT_SPORTS.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Workflow Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white">
                    <option value="DRAFT">Draft</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>

              {/* Cover Image + Crop + Alt + Credit */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                <div className="font-bold text-[#10B981]">Cover Media, Crop &amp; Attribution</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input type="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="Cover Image URL *" className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                  <select value={form.coverAspect} onChange={(e) => setForm({ ...form, coverAspect: e.target.value })} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white">
                    <option value="16:9">Crop 16:9</option>
                    <option value="4:3">Crop 4:3</option>
                    <option value="1:1">Crop 1:1</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input type="text" value={form.coverAlt} onChange={(e) => setForm({ ...form, coverAlt: e.target.value })} placeholder="Cover alt text (accessibility)" className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                  <input type="text" value={form.coverCredit} onChange={(e) => setForm({ ...form, coverCredit: e.target.value })} placeholder="Photo credit (e.g. Sports Ghuru Lens)" className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Summary</label>
                <textarea rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              </div>

              {/* Rich Text Toolbar + Body */}
              <div>
                <div className="flex flex-wrap items-center gap-1 mb-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1.5">
                  <button type="button" onClick={() => insertSnippet('\n## Heading\n')} className="px-2 py-1 rounded bg-slate-800 text-white font-bold">H2</button>
                  <button type="button" onClick={() => insertSnippet('\n### Subheading\n')} className="px-2 py-1 rounded bg-slate-800 text-white font-bold">H3</button>
                  <button type="button" onClick={() => insertSnippet('**bold**')} className="px-2 py-1 rounded bg-slate-800 text-white font-bold">B</button>
                  <button type="button" onClick={() => insertSnippet('\n> Pull quote\n')} className="px-2 py-1 rounded bg-slate-800 text-white inline-flex items-center gap-1"><Quote className="w-3 h-3" /> Quote</button>
                  <button type="button" onClick={() => insertSnippet('\n- Bullet item\n')} className="px-2 py-1 rounded bg-slate-800 text-white inline-flex items-center gap-1"><List className="w-3 h-3" /> List</button>
                  <button type="button" onClick={() => insertSnippet('\n![Alt](https://...)\n')} className="px-2 py-1 rounded bg-slate-800 text-white inline-flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Image</button>
                  <button type="button" onClick={() => insertSnippet('\n[video:https://youtube.com/...]\n')} className="px-2 py-1 rounded bg-slate-800 text-white inline-flex items-center gap-1"><Video className="w-3 h-3" /> Video</button>
                  <button type="button" onClick={() => insertSnippet('\n[scorecard:MATCH_ID]\n')} className="px-2 py-1 rounded bg-slate-800 text-[#A3E635] inline-flex items-center gap-1"><Radio className="w-3 h-3" /> Scorecard</button>
                </div>
                <textarea
                  ref={bodyRef}
                  rows={6}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write article body (supports headings, quotes, lists, inline images, video & scorecard embeds)..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs"
                />
              </div>

              {/* Tags, Area Tags, Author, Related Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Free Tags (comma-separated)</label>
                  <input type="text" value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} placeholder="Chennai, Kabaddi, Finals" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Chennai Area Tag</label>
                  <select
                    value={form.areaTags[0] || ''}
                    onChange={(e) => setForm({ ...form, areaTags: e.target.value ? [e.target.value] : [] })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="">All Chennai</option>
                    {CHENNAI_LOCALITIES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} placeholder="Author Name" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                <div className="space-y-1.5">
                  <input type="text" value={form.sourceAttribution} onChange={(e) => setForm({ ...form, sourceAttribution: e.target.value })} placeholder="Source attribution (e.g. News Ghuru / Amaze Times)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                  <div className="flex flex-wrap gap-1.5">
                    {SOURCE_PRESETS.map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, sourceAttribution: src }))}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          form.sourceAttribution === src
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {src}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <select value={form.linkedMatchId} onChange={(e) => setForm({ ...form, linkedMatchId: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-white">
                  <option value="">Link Match</option>
                  {linkOptions.matches.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
                </select>
                <select value={form.linkedTournamentId} onChange={(e) => setForm({ ...form, linkedTournamentId: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-white">
                  <option value="">Link Tournament</option>
                  {linkOptions.tournaments.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
                <select value={form.linkedAthleteId} onChange={(e) => setForm({ ...form, linkedAthleteId: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-white">
                  <option value="">Link Athlete</option>
                  {linkOptions.athletes.map((a) => <option key={a.id} value={a.id}>{a.displayName}</option>)}
                </select>
                <select value={form.linkedAcademyId} onChange={(e) => setForm({ ...form, linkedAcademyId: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-white">
                  <option value="">Link Academy</option>
                  {linkOptions.academies.map((ac) => <option key={ac.id} value={ac.id}>{ac.name}</option>)}
                </select>
              </div>

              {/* Publish Checklist */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="font-bold text-slate-300 mb-1.5">Publish Checklist</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {checklist.map((c) => (
                    <div key={c.label} className={`flex items-center gap-1.5 ${c.ok ? 'text-[#10B981]' : 'text-amber-400'}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button type="button" disabled={saving} onClick={() => handleSaveArticle()} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1.5">
                  <Save className="w-3.5 h-3.5" /> Save {form.status}
                </button>
                <button type="button" disabled={saving} onClick={() => handleSaveArticle('IN_REVIEW')} className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold">
                  Submit for Review
                </button>
                <button type="button" disabled={saving} onClick={() => handleSaveArticle('PUBLISHED')} className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-slate-950 font-black">
                  Publish Now
                </button>
              </div>
            </div>
          )}

          {editorTab === 'tamil' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div>
                  <div className="font-black text-white">Linked Tamil Version (தமிழ்)</div>
                  <div className="text-[11px] text-slate-400">Status: <strong className="text-[#A3E635]">{form.tamilStatus}</strong> — Editor approval required before Tamil renders publicly.</div>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await api.patch(`/admin/news/${editingId}`, buildPayload());
                        const res = await api.patch(`/admin/news/${editingId}/tamil-approve`);
                        if (res.data?.success) {
                          setForm((f) => ({ ...f, tamilStatus: 'APPROVED' }));
                          toast.success('Tamil version approved for public display!');
                          loadFiltered();
                          onChanged();
                        }
                      } catch (err: any) {
                        toast.error(err.response?.data?.error?.message || 'Fill Tamil headline & body first');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#10B981] text-slate-950 font-black"
                  >
                    Approve Tamil
                  </button>
                )}
              </div>
              <input type="text" value={form.titleTa} onChange={(e) => setForm({ ...form, titleTa: e.target.value, tamilStatus: form.tamilStatus === 'NONE' ? 'DRAFT' : form.tamilStatus })} placeholder="தலைப்பு (Tamil Headline)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <input type="text" value={form.subtitleTa} onChange={(e) => setForm({ ...form, subtitleTa: e.target.value })} placeholder="துணைத் தலைப்பு (Tamil Subtitle)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <textarea rows={2} value={form.summaryTa} onChange={(e) => setForm({ ...form, summaryTa: e.target.value })} placeholder="சுருக்கம் (Tamil Summary)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <textarea rows={6} value={form.contentTa} onChange={(e) => setForm({ ...form, contentTa: e.target.value, tamilStatus: form.tamilStatus === 'NONE' ? 'DRAFT' : form.tamilStatus })} placeholder="முழு செய்தி (Tamil Body)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
            </div>
          )}

          {editorTab === 'placement' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-black text-white">Scheduled Publishing (Asia/Kolkata)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                  <input type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                  <button type="button" disabled={saving || !form.scheduledAt} onClick={() => handleSaveArticle('SCHEDULED')} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black">
                    Schedule Publish (IST)
                  </button>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2 text-white font-bold">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="accent-[#10B981]" />
                  Pin to Homepage Featured
                </label>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Featured Order (0 = First)</label>
                  <input type="number" min={0} value={form.featuredOrder} onChange={(e) => setForm({ ...form, featuredOrder: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-white" />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2 text-white font-bold">
                  <input type="checkbox" checked={form.isBreaking} onChange={(e) => setForm({ ...form, isBreaking: e.target.checked })} className="accent-red-500" />
                  Show in Breaking News Ticker
                </label>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Breaking Expiry (IST)</label>
                  <input type="datetime-local" value={form.breakingExpiresAt} onChange={(e) => setForm({ ...form, breakingExpiresAt: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-white" />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <label className="block font-bold text-slate-300 mb-1">Trending Mode</label>
                <select value={form.trendingOverride} onChange={(e) => setForm({ ...form, trendingOverride: e.target.value as any })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white">
                  <option value="auto">Auto (Ranked by Real Views)</option>
                  <option value="true">Manual Override: Force Trending</option>
                  <option value="false">Manual Override: Exclude from Trending</option>
                </select>
              </div>
            </div>
          )}

          {editorTab === 'seo' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Real Views</div>
                  <div className="text-xl font-black text-white tabular-nums">{analytics.viewsCount}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Unique Readers</div>
                  <div className="text-xl font-black text-[#10B981] tabular-nums">{analytics.uniqueReadersCount}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">Shares</div>
                  <div className="text-xl font-black text-[#A3E635] tabular-nums">{analytics.sharesCount}</div>
                </div>
              </div>
              <input type="text" value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} placeholder="SEO Meta Title (defaults to headline)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <textarea rows={2} value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} placeholder="SEO Meta Description (<=160 chars)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <input type="url" value={form.ogImageUrl} onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })} placeholder="OG Social Image URL (defaults to cover image)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <label className="flex items-center gap-2 text-slate-200 font-bold">
                <input type="checkbox" checked={form.sitemapInclude} onChange={(e) => setForm({ ...form, sitemapInclude: e.target.checked })} className="accent-[#10B981]" />
                Include in Sitemap
              </label>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const txt = `🏆 ${form.title}\n${form.subtitle || form.summary}\nRead on Sports Ghuru: ${window.location.origin}/news/${form.slug}`;
                    navigator.clipboard.writeText(txt);
                    toast.success('WhatsApp / Instagram share text copied!');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-[#A3E635] font-bold"
                >
                  Copy WhatsApp / IG Text
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const canvas = document.createElement('canvas');
                    canvas.width = 1080;
                    canvas.height = 1080;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return;
                    ctx.fillStyle = '#060B19';
                    ctx.fillRect(0, 0, 1080, 1080);
                    ctx.fillStyle = '#064E3B';
                    ctx.fillRect(60, 60, 960, 140);
                    ctx.fillStyle = '#A3E635';
                    ctx.font = 'bold 34px "Noto Sans Tamil", Inter, sans-serif';
                    ctx.fillText(`SPORTS GHURU • ${form.sport.toUpperCase()}`, 100, 145);
                    ctx.fillStyle = '#FFFFFF';
                    ctx.font = 'bold 54px "Noto Sans Tamil", Inter, sans-serif';
                    ctx.fillText(form.title.slice(0, 42), 80, 380);
                    ctx.fillStyle = '#10B981';
                    ctx.font = 'bold 32px Inter, sans-serif';
                    ctx.fillText(form.category, 80, 960);
                    const a = document.createElement('a');
                    a.href = canvas.toDataURL('image/png');
                    a.download = `${form.slug || 'article'}-poster.png`;
                    a.click();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-bold"
                >
                  Download Share Poster PNG
                </button>
              </div>
            </div>
          )}

          {editorTab === 'preview' && (
            <div className="flex justify-center">
              <div className="w-[360px] max-w-full bg-slate-950 border border-slate-700 rounded-3xl p-4 space-y-3 shadow-2xl">
                <div className="text-[10px] font-black uppercase text-[#10B981]">{form.sport} • {form.category}</div>
                <h3 className="text-lg font-black text-white leading-snug">{form.title || 'Untitled Article'}</h3>
                {form.subtitle && <p className="text-xs text-slate-300 font-medium">{form.subtitle}</p>}
                <div className="text-[11px] text-slate-400">By {form.authorName}</div>
                {form.imageUrl && (
                  <figure className="space-y-1">
                    <img src={form.imageUrl} alt={form.coverAlt || form.title} className="w-full h-44 object-cover rounded-2xl" />
                    {form.coverCredit && <figcaption className="text-[10px] text-slate-500">Photo: {form.coverCredit}</figcaption>}
                  </figure>
                )}
                {form.summary && <p className="text-xs font-semibold text-slate-200">{form.summary}</p>}
                <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">{form.content}</div>
              </div>
            </div>
          )}

          {editorTab === 'revisions' && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {revisions.length === 0 ? (
                <p className="text-slate-400 py-4 text-center">No revision history yet.</p>
              ) : (
                revisions.map((rev) => (
                  <div key={rev.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-black text-white">v{rev.versionNumber} • {rev.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {rev.status} • {rev.editedByName || 'Editor'} • {rev.note} •{' '}
                        {new Date(rev.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreRevision(rev.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-[#A3E635] font-bold inline-flex items-center gap-1 shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
