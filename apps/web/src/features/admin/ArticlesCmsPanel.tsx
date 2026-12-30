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
  Trophy,
  Upload,
  Video,
  Award,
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
  const [pubGuide, setPubGuide] = useState<'NEWS' | 'SCORECARD' | 'TOURNAMENT' | 'SPOTLIGHT'>('NEWS');
  const [showTamilFields, setShowTamilFields] = useState(false);
  const [showLinksFields, setShowLinksFields] = useState(false);
  const [showAdvancedFields, setShowAdvancedFields] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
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

  const openNewEditor = async (guide: 'NEWS' | 'SCORECARD' | 'TOURNAMENT' | 'SPOTLIGHT' = 'NEWS') => {
    setEditingId(null);
    setPubGuide(guide);
    setShowTamilFields(false);
    setShowLinksFields(guide !== 'NEWS');
    setShowAdvancedFields(false);
    setRevisions([]);
    setAutosaveLabel(null);
    const defaultCategory =
      guide === 'SCORECARD'
        ? 'Match Report'
        : guide === 'TOURNAMENT'
          ? 'Tournament News'
          : guide === 'SPOTLIGHT'
            ? 'Academy Spotlight'
            : 'Match Report';
    const defaultSource = guide === 'NEWS' ? 'News Ghuru' : 'Sports Ghuru Desk';
    setForm({
      title: '',
      slug: '',
      subtitle: '',
      summary: '',
      content:
        guide === 'SCORECARD'
          ? '## Match Result\n\n## Top Performers\n- Batting:\n- Bowling:\n\n## Turning Point\n'
          : guide === 'TOURNAMENT'
            ? '## Tournament Highlights\n\n## Standings / Next Fixtures\n'
            : guide === 'SPOTLIGHT'
              ? '## About the Academy / Athlete\n\n## Key Achievements\n'
              : '',
      sport: 'Cricket',
      category: defaultCategory,
      status: 'PUBLISHED',
      imageUrl: '',
      coverAlt: '',
      coverCredit: '',
      coverAspect: '16:9',
      authorName: 'Sports Ghuru Editorial Desk',
      authorRole: 'Senior Sports Correspondent',
      sourceAttribution: defaultSource,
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
    setPubGuide(
      art.linkedMatchId
        ? 'SCORECARD'
        : art.linkedTournamentId
          ? 'TOURNAMENT'
          : art.linkedAcademyId || art.linkedAthleteId
            ? 'SPOTLIGHT'
            : 'NEWS'
    );
    setShowTamilFields(Boolean(art.titleTa || art.contentTa));
    setShowLinksFields(Boolean(art.linkedMatchId || art.linkedTournamentId || art.linkedAthleteId || art.linkedAcademyId));
    setShowAdvancedFields(false);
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

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be smaller than 10MB');
      return;
    }
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('Invalid image file'));
          img.onload = () => {
            const maxW = 1200;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            if (!ctx) return resolve(String(reader.result));
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.8));
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      toast.success('Image attached and optimized for fast loading!');
    } catch (err: any) {
      toast.error(err?.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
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
            <FileText className="w-5 h-5 text-[var(--sg-accent)]" /> Newsroom CMS Control Centre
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
            onClick={() => openNewEditor('NEWS')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--sg-accent)] hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 shadow-lg"
          >
            <Plus className="w-4 h-4" /> New Article
          </button>
        </div>
      </div>

      {/* Separate Publication Guides (News / Scorecard / Tournament / Spotlight) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            key: 'NEWS' as const,
            title: 'News Article',
            subtitle: 'Amaze Times single-page flow • News Ghuru / Amaze Times',
            cta: '+ Publish News',
            Icon: FileText,
            cls: 'from-amber-500/15 to-slate-900 border-amber-500/40 text-amber-300',
          },
          {
            key: 'SCORECARD' as const,
            title: 'Match Scorecard Story',
            subtitle: 'Pre-filled recap template + Link live match scorecard',
            cta: '+ Match Report',
            Icon: Radio,
            cls: 'from-emerald-500/15 to-slate-900 border-emerald-500/40 text-emerald-300',
          },
          {
            key: 'TOURNAMENT' as const,
            title: 'Tournament Update',
            subtitle: 'Draws, winners & fixtures + Link tournament page',
            cta: '+ Tournament Post',
            Icon: Trophy,
            cls: 'from-blue-500/15 to-slate-900 border-blue-500/40 text-blue-300',
          },
          {
            key: 'SPOTLIGHT' as const,
            title: 'Academy / Athlete Spotlight',
            subtitle: 'Featured stories + Free Trial CTA link',
            cta: '+ Spotlight Post',
            Icon: Award,
            cls: 'from-purple-500/15 to-slate-900 border-purple-500/40 text-purple-300',
          },
        ].map(({ key, title, subtitle, cta, Icon, cls }) => (
          <button
            key={key}
            type="button"
            onClick={() => openNewEditor(key)}
            className={`text-left p-4 rounded-2xl bg-gradient-to-br ${cls} border hover:scale-[1.01] transition-all flex flex-col justify-between gap-2.5`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="w-9 h-9 rounded-xl bg-black/30 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[13px] font-black px-2 py-0.5 rounded-full bg-black/30 text-white">
                {cta}
              </span>
            </div>
            <div>
              <div className="text-sm font-black text-white">{title}</div>
              <div className="text-[13px] text-slate-300 mt-0.5 leading-snug">{subtitle}</div>
            </div>
          </button>
        ))}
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
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{tile.label}</div>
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
                ? 'bg-[var(--sg-accent)] text-slate-950 border-emerald-400 font-black'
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
                className={`px-2.5 py-1 rounded-lg text-[13px] font-bold border ${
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
              className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-[13px]"
            />
            <input
              type="text"
              value={authorFilter}
              onChange={(e) => setAuthorFilter(e.target.value)}
              placeholder="Author..."
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-[13px] w-32"
            />
          </div>

          <label className="inline-flex items-center gap-1.5 text-[13px] font-bold text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={(e) =>
                setSelectedIds(e.target.checked ? visibleArticles.map((a) => a.id) : [])
              }
              className="w-3.5 h-3.5 accent-[var(--sg-accent)]"
            />
            Select All Visible ({visibleArticles.length})
          </label>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-[var(--sg-accent-deep)] border border-emerald-500/50 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-black text-[var(--sg-lime)]">{selectedIds.length} article(s) selected</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => handleBulk('PUBLISH')} className="px-3 py-1.5 rounded-lg bg-[var(--sg-accent)] text-slate-950 font-black">Bulk Publish</button>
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
                    className="mt-1.5 w-4 h-4 accent-[var(--sg-accent)]"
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
                      <span className={`px-2 py-0.5 rounded-full text-xs font-black border ${WORKFLOW_BADGE[art.status || 'PUBLISHED'] || WORKFLOW_BADGE.PUBLISHED}`}>
                        {art.status || 'PUBLISHED'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-300">
                        {art.sport} • {art.category}
                      </span>
                      {art.sourceAttribution && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          {art.sourceAttribution}
                        </span>
                      )}
                      {art.tamilStatus === 'APPROVED' && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-black bg-emerald-500/15 text-emerald-300">தமிழ்</span>
                      )}
                    </div>
                    <h3 className="text-sm font-black text-white truncate">{art.title}</h3>
                    <div className="text-[13px] text-slate-400 flex flex-wrap items-center gap-3 mt-0.5">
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
                    <span className="text-xs font-bold text-slate-500">#</span>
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
                    className={`px-2 py-1.5 rounded-lg text-xs font-black border transition-colors ${
                      art.isBreaking ? 'bg-red-600 text-white border-red-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    <Flame className="w-3 h-3 inline mr-0.5" /> BREAK
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFlag(art, 'isFeatured')}
                    title="Toggle Featured"
                    className={`px-2 py-1.5 rounded-lg text-xs font-black border transition-colors ${
                      art.isFeatured ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    <Star className="w-3 h-3 inline mr-0.5" /> FEAT
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFlag(art, 'isTrending')}
                    title="Toggle Trending"
                    className={`px-2 py-1.5 rounded-lg text-xs font-black border transition-colors ${
                      art.isTrending ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    <TrendingUp className="w-3 h-3 inline mr-0.5" /> TREND
                  </button>
                  <button type="button" onClick={() => openEditEditor(art)} className="px-2.5 py-1.5 rounded-lg bg-[var(--sg-accent-deep)] text-[var(--sg-lime)] text-xs font-bold inline-flex items-center gap-1">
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
                      className="px-3 py-1.5 rounded-lg bg-[var(--sg-accent)] text-slate-950 font-black"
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

      {/* Amaze Times-Style Single-Page Article Editor Modal */}
      <Modal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={
          editingId
            ? 'Edit Article'
            : pubGuide === 'SCORECARD'
              ? 'Publish Match Scorecard Story'
              : pubGuide === 'TOURNAMENT'
                ? 'Publish Tournament Update'
                : pubGuide === 'SPOTLIGHT'
                  ? 'Publish Academy / Athlete Spotlight'
                  : 'Create News Article'
        }
        subtitle={
          autosaveLabel ||
          (pubGuide === 'NEWS'
            ? 'Single-page fast publishing (Amaze Times workflow)'
            : `Guide: ${pubGuide} • All fields in one clean scrollable form`)
        }
        maxWidth="3xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSaveArticle('PUBLISHED');
          }}
          className="space-y-4 text-xs sm:text-sm"
        >
          {/* Quick Publication Guide Switcher (inside modal) */}
          <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-800">
            <span className="text-[13px] font-bold uppercase tracking-wider text-slate-500 mr-1">Guide:</span>
            {([
              ['NEWS', 'News Article'],
              ['SCORECARD', 'Scorecard Story'],
              ['TOURNAMENT', 'Tournament Update'],
              ['SPOTLIGHT', 'Spotlight'],
            ] as const).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setPubGuide(k);
                  if (k !== 'NEWS') setShowLinksFields(true);
                  if (k === 'SCORECARD') setForm((f) => ({ ...f, category: 'Match Report' }));
                  if (k === 'TOURNAMENT') setForm((f) => ({ ...f, category: 'Tournament News' }));
                  if (k === 'SPOTLIGHT') setForm((f) => ({ ...f, category: 'Academy Spotlight' }));
                }}
                className={`px-2.5 py-1 rounded-lg text-[13px] font-bold border ${
                  pubGuide === k
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-black'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* 1. Headline */}
          <div>
            <label className="font-bold text-slate-200 block mb-1">1. Headline (Title) *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Enter news headline..."
              className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white font-semibold outline-none"
            />
          </div>

          {/* 2. Subtitle */}
          <div>
            <label className="font-bold text-slate-200 block mb-1">2. Subtitle</label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="Optional one-line hook below the headline..."
              className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white outline-none"
            />
          </div>

          {/* 3. Short Description / Summary */}
          <div>
            <label className="font-bold text-slate-200 block mb-1">3. Short Description / Summary *</label>
            <textarea
              rows={2}
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Short 1–2 sentence summary shown on cards & WhatsApp previews..."
              className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white outline-none"
            />
          </div>

          {/* 4. Detailed Description / Full Content */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="font-bold text-slate-200">4. Detailed Description / Full Content *</label>
              <div className="flex flex-wrap items-center gap-1 text-[13px]">
                <button type="button" onClick={() => insertSnippet('\n## Heading\n')} className="px-2 py-0.5 rounded bg-slate-800 text-white font-bold">H2</button>
                <button type="button" onClick={() => insertSnippet('\n> Quote\n')} className="px-2 py-0.5 rounded bg-slate-800 text-white inline-flex items-center gap-1"><Quote className="w-3 h-3" /> Quote</button>
                <button type="button" onClick={() => insertSnippet('\n- Item\n')} className="px-2 py-0.5 rounded bg-slate-800 text-white inline-flex items-center gap-1"><List className="w-3 h-3" /> List</button>
                <button type="button" onClick={() => insertSnippet('\n[video:https://youtube.com/...]\n')} className="px-2 py-0.5 rounded bg-slate-800 text-white inline-flex items-center gap-1"><Video className="w-3 h-3" /> Video</button>
                {pubGuide === 'SCORECARD' && (
                  <button type="button" onClick={() => insertSnippet('\n[scorecard:MATCH_ID]\n')} className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold inline-flex items-center gap-1"><Radio className="w-3 h-3" /> Scorecard</button>
                )}
              </div>
            </div>
            <textarea
              ref={bodyRef}
              rows={6}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write the full article details..."
              className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white outline-none leading-relaxed"
            />
          </div>

          {/* 5. SEO Description & 6. Tags / Hashtags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-200 block mb-1">5. SEO Description / Keywords</label>
              <input
                type="text"
                value={form.metaDescription}
                onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                placeholder="e.g. Chennai cricket, TNPL, school tournament..."
                className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-200 block mb-1">6. Tags (comma-separated)</label>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                placeholder="e.g. Cricket, Chennai, Finals"
                className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white outline-none"
              />
            </div>
          </div>

          {/* 7. Writer / Author & Source Credit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-200 block mb-1">7. Writer / Author Name</label>
              <input
                type="text"
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                placeholder="Sports Ghuru Editorial Desk"
                className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-200 block mb-1">Source Credit</label>
              <input
                type="text"
                value={form.sourceAttribution}
                onChange={(e) => setForm({ ...form, sourceAttribution: e.target.value })}
                placeholder="News Ghuru / Amaze Times / Sports Ghuru Desk"
                className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {SOURCE_PRESETS.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, sourceAttribution: src }))}
                    className={`px-2 py-0.5 rounded-md text-xs font-bold border ${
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

          {/* 8. Category, Sport & Chennai Area */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-200 block mb-1">8. Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 rounded-xl p-3 text-white"
              >
                {ARTICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-200 block mb-1">Primary Sport *</label>
              <select
                value={form.sport}
                onChange={(e) => setForm({ ...form, sport: e.target.value })}
                className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 rounded-xl p-3 text-white"
              >
                {DEFAULT_SPORTS.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-200 block mb-1">Chennai Area</label>
              <select
                value={form.areaTags[0] || ''}
                onChange={(e) => setForm({ ...form, areaTags: e.target.value ? [e.target.value] : [] })}
                className="w-full bg-[var(--sg-bg-inset)] border border-slate-700 rounded-xl p-3 text-white"
              >
                <option value="">All Chennai</option>
                {CHENNAI_LOCALITIES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
          </div>

          {/* 9. Image File Upload (Amaze Times style drag/browse + live preview + URL fallback) */}
          <div className="space-y-2">
            <label className="font-bold text-slate-200 block">9. Cover Image (Upload File or Paste URL) *</label>
            {form.imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-700 aspect-video max-h-52 bg-slate-900 group">
                <img src={form.imageUrl} alt={form.coverAlt || form.title || 'Preview'} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                  <label className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-4 h-4" /> Replace Image
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageFileChange} />
                  </label>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, imageUrl: '' })}
                    className="bg-red-600 hover:bg-red-500 text-white font-black px-3.5 py-2 rounded-xl text-xs"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-700 hover:border-amber-500 bg-[var(--sg-bg-inset)] rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition text-center space-y-1.5">
                <Upload className="w-7 h-7 text-amber-400" />
                <span className="font-bold text-slate-200 text-xs sm:text-sm">Browse Image File (Auto-Optimized)</span>
                <span className="text-[13px] text-slate-500">JPG, PNG, WEBP — max 10MB</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageFileChange} />
              </label>
            )}
            {uploadingImage && <span className="text-xs font-bold text-amber-400 block">Optimizing &amp; attaching image…</span>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="Or paste Image URL (https://...)"
                className="bg-[var(--sg-bg-inset)] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={form.coverCredit}
                onChange={(e) => setForm({ ...form, coverCredit: e.target.value })}
                placeholder="Photo credit (e.g. News Ghuru team)"
                className="bg-[var(--sg-bg-inset)] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* 10. Simple Placement Checkboxes (Exact Amaze Times trio) */}
          <div className="flex flex-wrap gap-5 pt-2 pb-1 font-bold text-xs text-slate-200">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isBreaking}
                onChange={(e) => setForm({ ...form, isBreaking: e.target.checked })}
                className="accent-red-500 w-4 h-4"
              />
              <span>Breaking News</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="accent-amber-500 w-4 h-4"
              />
              <span>Lead Hero (Featured)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isTrending}
                onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                className="accent-emerald-500 w-4 h-4"
              />
              <span>Top Story (Trending)</span>
            </label>
          </div>

          {/* Optional Expandable Sections (keeps News publishing ultra fast!) */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowLinksFields((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${showLinksFields ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-900 text-slate-300 border-slate-700'}`}
              >
                {showLinksFields ? '− Hide' : '+ Link'} Match / Tournament / Academy
              </button>
              <button
                type="button"
                onClick={() => setShowTamilFields((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${showTamilFields ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-900 text-slate-300 border-slate-700'}`}
              >
                {showTamilFields ? '− Hide' : '+ Add'} தமிழ் Translation
              </button>
              <button
                type="button"
                onClick={() => setShowAdvancedFields((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${showAdvancedFields ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' : 'bg-slate-900 text-slate-300 border-slate-700'}`}
              >
                {showAdvancedFields ? '− Hide' : '+ Show'} Schedule / SEO / Revisions
              </button>
            </div>

            {showLinksFields && (
              <div className="p-3.5 rounded-2xl bg-[var(--sg-bg-inset)] border border-emerald-500/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                <select value={form.linkedMatchId} onChange={(e) => setForm({ ...form, linkedMatchId: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-white">
                  <option value="">Link Match Scorecard</option>
                  {linkOptions.matches.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
                </select>
                <select value={form.linkedTournamentId} onChange={(e) => setForm({ ...form, linkedTournamentId: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-white">
                  <option value="">Link Tournament</option>
                  {linkOptions.tournaments.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
                <select value={form.linkedAthleteId} onChange={(e) => setForm({ ...form, linkedAthleteId: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-white">
                  <option value="">Link Athlete</option>
                  {linkOptions.athletes.map((a) => <option key={a.id} value={a.id}>{a.displayName}</option>)}
                </select>
                <select value={form.linkedAcademyId} onChange={(e) => setForm({ ...form, linkedAcademyId: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-white">
                  <option value="">Link Academy</option>
                  {linkOptions.academies.map((ac) => <option key={ac.id} value={ac.id}>{ac.name}</option>)}
                </select>
              </div>
            )}

            {showTamilFields && (
              <div className="p-3.5 rounded-2xl bg-[var(--sg-bg-inset)] border border-amber-500/30 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300">தமிழ் Version (Status: {form.tamilStatus})</span>
                  {editingId && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await api.patch(`/admin/news/${editingId}`, buildPayload());
                          const res = await api.patch(`/admin/news/${editingId}/tamil-approve`);
                          if (res.data?.success) {
                            setForm((f) => ({ ...f, tamilStatus: 'APPROVED' }));
                            toast.success('Tamil version approved!');
                            loadFiltered();
                            onChanged();
                          }
                        } catch (err: any) {
                          toast.error(err.response?.data?.error?.message || 'Fill Tamil headline & body first');
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--sg-accent)] text-slate-950 font-black"
                    >
                      Approve Tamil
                    </button>
                  )}
                </div>
                <input type="text" value={form.titleTa} onChange={(e) => setForm({ ...form, titleTa: e.target.value, tamilStatus: form.tamilStatus === 'NONE' ? 'DRAFT' : form.tamilStatus })} placeholder="தலைப்பு (Tamil Headline)" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                <textarea rows={2} value={form.summaryTa} onChange={(e) => setForm({ ...form, summaryTa: e.target.value })} placeholder="சுருக்கம் (Tamil Summary)" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                <textarea rows={4} value={form.contentTa} onChange={(e) => setForm({ ...form, contentTa: e.target.value, tamilStatus: form.tamilStatus === 'NONE' ? 'DRAFT' : form.tamilStatus })} placeholder="முழு செய்தி (Tamil Body)" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white" />
              </div>
            )}

            {showAdvancedFields && (
              <div className="p-3.5 rounded-2xl bg-[var(--sg-bg-inset)] border border-slate-700 space-y-2.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Custom Slug (optional)" className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                  <input type="text" value={form.coverAlt} onChange={(e) => setForm({ ...form, coverAlt: e.target.value })} placeholder="Image Alt Text (accessibility)" className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                  <input type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                  <button type="button" disabled={saving || !form.scheduledAt} onClick={() => handleSaveArticle('SCHEDULED')} className="px-3 py-2 rounded-xl bg-blue-600 disabled:opacity-50 text-white font-bold">
                    Schedule Publish (IST)
                  </button>
                </div>
                {editingId && revisions.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-800 max-h-40 overflow-y-auto">
                    <div className="font-bold text-slate-300 flex items-center gap-1"><History className="w-3.5 h-3.5" /> Revisions ({revisions.length})</div>
                    {revisions.map((rev) => (
                      <div key={rev.id} className="flex items-center justify-between gap-2 text-[13px] bg-slate-900 p-2 rounded-lg">
                        <span className="truncate text-slate-300">v{rev.versionNumber} • {rev.title}</span>
                        <button type="button" onClick={() => handleRestoreRevision(rev.id)} className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold shrink-0">Restore</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Amaze Times-Style Full-Width Action Bar */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveArticle('DRAFT')}
              className="sm:w-44 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs sm:text-sm disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-red-600/25 disabled:opacity-50 transition"
            >
              {saving ? 'Publishing Article...' : editingId ? 'Save & Publish Changes' : 'Save / Publish Article'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
