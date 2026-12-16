import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Gift,
  Heart,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Music,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  GalleryItem,
  GiftAccount,
  GiftAccountType,
  GiftConfirmation,
  Guest,
  GuestbookEntry,
  GuestStats,
  LoveStoryItem,
  RsvpStatus,
  WeddingSettings,
} from '../types';
import { extractSpreadsheetId } from '../services/googleSheets';
import { exportGuestsToExcel, exportGuestsToPDF } from '../services/exportData';
import { generateWeddingAppsScript } from '../services/appsScriptTemplate';
import { weddingAudio } from '../services/audioEngine';
import { ResilientImage } from './ResilientImage';
import {
  buildEventIsoFromLabels,
  composeIsoFromPickers,
  computeCountdownParts,
  extractDateInputValue,
  extractTimeInputValue,
  extractTzOffset,
  parseEventTargetTimestamp,
  parseSingleDateStringToMs,
  resolveEffectiveEventIso,
  type IndonesiaTzOffset,
} from '../utils/eventDate';
import { composeCoupleOgImageFile } from '../utils/composeCoupleOgImage';
import { DEFAULT_COUPLE_SHARE_IMAGE } from '../utils/ogHtml';
import {
  buildWhatsAppInviteMessage,
  buildWhatsAppSendUrl,
} from '../utils/whatsappMessage';

type AdminTab =
  | 'overview'
  | 'guests'
  | 'gifts'
  | 'sheets'
  | 'content'
  | 'stories'
  | 'gallery'
  | 'map_music'
  | 'guestbook';

interface AdminDashboardProps {
  onBackToInvitation: () => void;
  liveEventSignal: number; // increments when WS receives guest/rsvp/guestbook/settings updates
}

function statusText(status: RsvpStatus): string {
  if (status === 'attending') return 'Hadir';
  if (status === 'not_attending') return 'Tidak Hadir';
  return 'Menunggu';
}

function statusColorClass(status: RsvpStatus): string {
  if (status === 'attending') return 'text-[#1F4E3D] font-semibold';
  if (status === 'not_attending') return 'text-red-700 font-medium';
  return 'text-[#8A6A3E] font-medium';
}

function formatSafeDateTime(value: string): string {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('id-ID');
}

export function AdminDashboard({
  onBackToInvitation,
  liveEventSignal,
}: AdminDashboardProps) {
  // Admin Auth State (token kept strictly in React memory)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [needsClaim, setNeedsClaim] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard Data State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guestbookSearch, setGuestbookSearch] = useState('');

  const [settings, setSettings] = useState<WeddingSettings | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>([]);
  const [giftAccounts, setGiftAccounts] = useState<GiftAccount[]>([]);
  const [gifts, setGifts] = useState<GiftConfirmation[]>([]);
  const [stats, setStats] = useState<GuestStats>({
    total_invited: 0,
    attending_count: 0,
    not_attending_count: 0,
    pending_count: 0,
    total_pax_attending: 0,
    unsynced_count: 0,
  });
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Guest Filter & Form State
  const [guestSearch, setGuestSearch] = useState('');
  const [guestFilter, setGuestFilter] = useState<'all' | RsvpStatus>('all');
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestGroup, setNewGuestGroup] = useState('Sahabat');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [quickShareGuestName, setQuickShareGuestName] = useState('');
  const [copiedGeneralWa, setCopiedGeneralWa] = useState(false);

  // Gift Account Form State
  const [newGiftType, setNewGiftType] = useState<GiftAccountType>('bank');
  const [newGiftProvider, setNewGiftProvider] = useState('');
  const [newGiftNumber, setNewGiftNumber] = useState('');
  const [newGiftHolder, setNewGiftHolder] = useState('');
  const [newGiftNotes, setNewGiftNotes] = useState('');
  const [editingGiftAcc, setEditingGiftAcc] = useState<GiftAccount | null>(null);

  // Gallery Form State
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  // Love Story Form State
  const [stories, setStories] = useState<LoveStoryItem[]>([]);
  const [primaryStoryDraft, setPrimaryStoryDraft] = useState<{
    id: number | null;
    date_label: string;
    title: string;
    story: string;
    image_url: string;
  }>({
    id: null,
    date_label: '',
    title: '',
    story: '',
    image_url: '',
  });
  const primaryStoryInitRef = useRef(false);
  const [editingStory, setEditingStory] = useState<LoveStoryItem | null>(null);
  const [savingStory, setSavingStory] = useState(false);
  const [uploadingStoryPhoto, setUploadingStoryPhoto] = useState(false);

  // Content & Map/Music Draft State
  const [draftSettings, setDraftSettings] = useState<WeddingSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [composingShareImage, setComposingShareImage] = useState(false);
  const [countdownNow, setCountdownNow] = useState(() => Date.now());
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewMuted, setPreviewMuted] = useState(false);

  // Single-Flow Google Sheets & Apps Script Auto-Sync State (No Google Login Required)
  const [sheetInputId, setSheetInputId] = useState('');
  const sheetInputInitRef = useRef(false);
  const [appsScriptUrlInput, setAppsScriptUrlInput] = useState('');
  const [appsScriptServerUrl, setAppsScriptServerUrl] = useState(() => {
    if (typeof window === 'undefined') return '';
    const { hostname, origin } = window.location;
    if (hostname.startsWith('ais-dev-')) {
      return `https://${hostname.replace(/^ais-dev-/, 'ais-pre-')}`;
    }
    return origin;
  });
  const [editingSheetConn, setEditingSheetConn] = useState(false);
  const [appsScriptBusy, setAppsScriptBusy] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [appsScriptMsg, setAppsScriptMsg] = useState('');
  const appsScriptInitRef = useRef(false);

  // Confirmation modal for deleting items
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'guest' | 'gallery' | 'stories' | 'guestbook' | 'gift_account' | 'gift';
    id: number;
    label: string;
  } | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      weddingAudio.stop();
    };
  }, []);

  useEffect(() => {
    if (activeTab !== 'content') return;
    setCountdownNow(Date.now());
    const id = window.setInterval(() => setCountdownNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeTab]);

  // Check admin auth status on mount
  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => {
        if (!r.ok) throw new Error('Gagal memeriksa status autentikasi');
        return r.json();
      })
      .then((d) => {
        setNeedsClaim(Boolean(d.needsClaim));
        setEnvConfigured(Boolean(d.envConfigured));
      })
      .catch(() => {
        setAuthError('Tidak dapat terhubung ke server.');
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const fetchDashboard = useCallback(async () => {
    if (!authToken) return;
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setAuthToken(null);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Gagal memuat data dashboard.');
        return;
      }
      setSettings(data.settings);
      setDraftSettings((prev) => (prev ? prev : data.settings));
      setGuests(Array.isArray(data.guests) ? data.guests : []);
      setGallery(Array.isArray(data.gallery) ? data.gallery : []);
      const nextStories: LoveStoryItem[] = Array.isArray(data.stories) ? data.stories : [];
      setStories(nextStories);
      if (!primaryStoryInitRef.current && nextStories.length > 0) {
        const first = nextStories[0];
        setPrimaryStoryDraft({
          id: first.id,
          date_label: first.date_label || '',
          title: first.title || '',
          story: first.story || '',
          image_url: first.image_url || '',
        });
        primaryStoryInitRef.current = true;
      }
      setGuestbook(Array.isArray(data.guestbook) ? data.guestbook : []);
      setGiftAccounts(Array.isArray(data.giftAccounts) ? data.giftAccounts : []);
      setGifts(Array.isArray(data.gifts) ? data.gifts : []);
      if (data.stats) setStats(data.stats);
      if (!sheetInputInitRef.current && data.settings?.spreadsheet_id) {
        setSheetInputId(`https://docs.google.com/spreadsheets/d/${data.settings.spreadsheet_id}`);
        sheetInputInitRef.current = true;
      }
      if (!appsScriptInitRef.current && typeof data.settings?.apps_script_url === 'string') {
        setAppsScriptUrlInput(data.settings.apps_script_url);
        appsScriptInitRef.current = true;
      }
    } catch {
      showToast('Koneksi ke server terputus.');
    } finally {
      setLoadingData(false);
    }
  }, [authToken, showToast]);

  useEffect(() => {
    if (authToken) {
      void fetchDashboard();
    }
  }, [authToken, liveEventSignal, fetchDashboard]);

  const handleAdminAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (needsClaim && passwordInput !== confirmPasswordInput) {
      setAuthError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const endpoint = needsClaim ? '/api/admin/bootstrap' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Autentikasi gagal.');
      setAuthToken(data.token);
      setNeedsClaim(false);
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Gagal masuk.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const compressImageIfNeeded = async (file: File): Promise<File> => {
    if (
      !file.type.startsWith('image/') ||
      file.type === 'image/gif' ||
      file.type === 'image/svg+xml' ||
      file.size <= 2.5 * 1024 * 1024
    ) {
      return file;
    }
    try {
      const objectUrl = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Gagal membaca gambar'));
        el.src = objectUrl;
      });
      URL.revokeObjectURL(objectUrl);

      const maxDim = 2200;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.86)
      );
      if (!blob || blob.size >= file.size) return file;
      const safeBase = file.name.replace(/\.[^.]+$/, '') || 'photo';
      return new File([blob], `${safeBase}.jpg`, { type: 'image/jpeg' });
    } catch {
      return file;
    }
  };

  const handleUploadFile = async (file: File): Promise<string | null> => {
    if (!authToken) return null;
    setUploadingFile(true);
    try {
      const prepared = await compressImageIfNeeded(file);
      const fd = new FormData();
      fd.append('file', prepared);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: fd,
      });
      if (res.status === 413) {
        throw new Error('Ukuran berkas terlalu besar untuk unggahan server (maksimal 5 MB).');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal mengunggah berkas.');
      return data.url as string;
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unggahan gagal.');
      return null;
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSaveSettings = async (patch?: Partial<WeddingSettings>) => {
    if (!authToken || !draftSettings) return;
    setSavingSettings(true);
    try {
      let autoLat = draftSettings.map_lat;
      let autoLng = draftSettings.map_lng;
      if (draftSettings.map_directions_url) {
        const match =
          draftSettings.map_directions_url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
          draftSettings.map_directions_url.match(/q=(-?\d+\.\d+),(-?\d+\.\d+)/) ||
          draftSettings.map_directions_url.match(/ll=(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (match) {
          const latVal = Number(match[1]);
          const lngVal = Number(match[2]);
          if (Number.isFinite(latVal) && Number.isFinite(lngVal)) {
            autoLat = latVal;
            autoLng = lngVal;
          }
        }
      }
      const {
        spreadsheet_id: _sid,
        spreadsheet_title: _stitle,
        sheet_name: _sname,
        apps_script_url: _aurl,
        apps_script_secret: _asec,
        last_synced_at: _lsync,
        apps_script_last_status: _lstat,
        apps_script_last_error: _lerr,
        ...editableDraft
      } = draftSettings;
      let normalizedEventIso = resolveEffectiveEventIso(
        editableDraft.event_date_iso,
        editableDraft.akad_date_label,
        editableDraft.akad_time
      );
      if (parseSingleDateStringToMs(normalizedEventIso) === null) {
        normalizedEventIso =
          buildEventIsoFromLabels(
            editableDraft.akad_date_label,
            editableDraft.akad_time
          ) || editableDraft.event_date_iso;
      }
      const baseWithCoords = {
        ...editableDraft,
        event_date_iso: normalizedEventIso,
        map_lat: autoLat,
        map_lng: autoLng,
      };
      const payload = patch ? { ...baseWithCoords, ...patch } : baseWithCoords;
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan pengaturan.');
      setSettings(data);
      setDraftSettings(data);
      showToast('Perubahan berhasil disimpan.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan.');
    } finally {
      setSavingSettings(false);
    }
  };

  const isAutoManagedShareImage = (url?: string) => {
    const clean = (url || '').trim();
    return !clean || clean === DEFAULT_COUPLE_SHARE_IMAGE || clean.includes('og-couple-');
  };

  const handleComposeCoupleShareImage = async (
    override?: {
      groomPhoto?: string;
      bridePhoto?: string;
      coupleTitle?: string;
      dateLabel?: string;
    },
    saveAfter = true
  ) => {
    if (!authToken || !draftSettings) return;
    const groomPhoto = (override?.groomPhoto ?? draftSettings.groom_photo).trim();
    const bridePhoto = (override?.bridePhoto ?? draftSettings.bride_photo).trim();
    if (!groomPhoto || !bridePhoto) {
      showToast('Pastikan foto kedua mempelai sudah terisi terlebih dahulu.');
      return;
    }
    setComposingShareImage(true);
    try {
      const ogFile = await composeCoupleOgImageFile({
        groomPhoto,
        bridePhoto,
        coupleTitle: override?.coupleTitle ?? draftSettings.couple_title,
        dateLabel: override?.dateLabel ?? draftSettings.akad_date_label,
      });
      const fd = new FormData();
      fd.append('file', ogFile);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Gagal mengunggah gambar pratinjau WhatsApp.');
      }
      const nextShareUrl = String(data.url);
      setDraftSettings((prev) => (prev ? { ...prev, share_image: nextShareUrl } : prev));
      if (saveAfter) {
        await handleSaveSettings({
          ...(override?.groomPhoto ? { groom_photo: override.groomPhoto } : {}),
          ...(override?.bridePhoto ? { bride_photo: override.bridePhoto } : {}),
          share_image: nextShareUrl,
        });
      }
      showToast('Foto pratinjau WhatsApp kedua mempelai berhasil dibuat & disimpan.');
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Gagal menggabungkan foto kedua mempelai. Coba unggah foto berdua langsung.'
      );
    } finally {
      setComposingShareImage(false);
    }
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !newGuestName.trim()) return;
    try {
      const res = await fetch('/api/admin/guests', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newGuestName.trim(),
          group_name: newGuestGroup.trim() || 'Sahabat',
          phone: newGuestPhone.trim(),
          rsvp_status: 'pending',
          pax_count: 1,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menambahkan tamu.');
      setNewGuestName('');
      setNewGuestPhone('');
      showToast('Tamu baru berhasil ditambahkan.');
      void fetchDashboard();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal menambahkan tamu.');
    }
  };

  const handleUpdateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !editingGuest) return;
    try {
      const res = await fetch(`/api/admin/guests/${editingGuest.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingGuest),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui data tamu.');
      setEditingGuest(null);
      showToast('Data tamu diperbarui.');
      void fetchDashboard();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui data tamu.');
    }
  };

  const handleExecuteDelete = async () => {
    if (!authToken || !confirmDelete) return;
    const { kind, id } = confirmDelete;
    const endpoint =
      kind === 'guest'
        ? `/api/admin/guests/${id}`
        : kind === 'gallery'
        ? `/api/admin/gallery/${id}`
        : kind === 'stories'
        ? `/api/admin/stories/${id}`
        : kind === 'gift_account'
        ? `/api/admin/gift-accounts/${id}`
        : kind === 'gift'
        ? `/api/admin/gifts/${id}`
        : `/api/admin/guestbook/${id}`;
    try {
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus data.');
      setConfirmDelete(null);
      if (kind === 'stories' && Array.isArray(data)) {
        setStories(data);
        if (data.length > 0) {
          syncPrimaryDraftFromList(data);
        } else {
          setPrimaryStoryDraft({
            id: null,
            date_label: '',
            title: '',
            story: '',
            image_url: '',
          });
        }
      }
      showToast('Data berhasil dihapus.');
      void fetchDashboard();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus data.');
    }
  };

  const handleAddGiftAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !newGiftProvider.trim() || !newGiftNumber.trim() || !newGiftHolder.trim()) {
      return;
    }
    try {
      const res = await fetch('/api/admin/gift-accounts', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: newGiftType,
          provider: newGiftProvider.trim(),
          account_number: newGiftNumber.trim(),
          account_holder: newGiftHolder.trim(),
          notes: newGiftNotes.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menambahkan rekening/alamat.');
      setNewGiftProvider('');
      setNewGiftNumber('');
      setNewGiftHolder('');
      setNewGiftNotes('');
      showToast('Rekening / alamat kado berhasil ditambahkan.');
      void fetchDashboard();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal menambahkan rekening/alamat.');
    }
  };

  const handleUpdateGiftAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !editingGiftAcc) return;
    try {
      const res = await fetch(`/api/admin/gift-accounts/${editingGiftAcc.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingGiftAcc),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui data.');
      setEditingGiftAcc(null);
      showToast('Rekening / alamat kado diperbarui.');
      void fetchDashboard();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui data.');
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !newPhotoUrl.trim()) return;
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: `Foto #${gallery.length + 1}`,
          caption: '',
          image_url: newPhotoUrl.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menambah foto.');
      setNewPhotoUrl('');
      if (Array.isArray(data)) setGallery(data);
      showToast('Foto ditambahkan ke galeri.');
      void fetchDashboard();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal menambah foto.');
    }
  };

  const syncPrimaryDraftFromList = (list: LoveStoryItem[]) => {
    if (list.length > 0) {
      const first = list[0];
      setPrimaryStoryDraft({
        id: first.id,
        date_label: first.date_label || '',
        title: first.title || '',
        story: first.story || '',
        image_url: first.image_url || '',
      });
      primaryStoryInitRef.current = true;
    }
  };

  const handleSavePrimaryStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    if (
      !primaryStoryDraft.title.trim() &&
      !primaryStoryDraft.story.trim() &&
      !primaryStoryDraft.image_url.trim() &&
      !primaryStoryDraft.date_label.trim()
    ) {
      showToast('Isi cerita cinta, judul, atau foto terlebih dahulu sebelum menyimpan.');
      return;
    }
    setSavingStory(true);
    try {
      const targetId = primaryStoryDraft.id ?? stories[0]?.id ?? null;
      const url = targetId ? `/api/admin/stories/${targetId}` : '/api/admin/stories';
      const method = targetId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date_label: primaryStoryDraft.date_label.trim(),
          title: primaryStoryDraft.title.trim(),
          story: primaryStoryDraft.story.trim(),
          image_url: primaryStoryDraft.image_url.trim(),
          sort_order: 1,
          make_primary: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan cerita cinta.');
      if (Array.isArray(data)) {
        setStories(data);
        syncPrimaryDraftFromList(data);
      }
      showToast('Cerita cinta & foto berhasil disimpan ke undangan.');
      void fetchDashboard();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan cerita cinta.');
    } finally {
      setSavingStory(false);
    }
  };

  const handleUpdateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !editingStory) return;
    setSavingStory(true);
    try {
      const res = await fetch(`/api/admin/stories/${editingStory.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingStory),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui babak cerita.');
      setEditingStory(null);
      if (Array.isArray(data)) {
        setStories(data);
        syncPrimaryDraftFromList(data);
      }
      showToast('Cerita cinta berhasil diperbarui.');
      void fetchDashboard();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui cerita.');
    } finally {
      setSavingStory(false);
    }
  };

  const handleSetPrimaryStory = async (item: LoveStoryItem) => {
    if (!authToken) return;
    setSavingStory(true);
    try {
      const res = await fetch(`/api/admin/stories/${item.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...item, make_primary: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menjadikan cerita utama.');
      if (Array.isArray(data)) {
        setStories(data);
        syncPrimaryDraftFromList(data);
      }
      showToast('Cerita cinta terpilih sekarang tampil di undangan.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal mengubah cerita utama.');
    } finally {
      setSavingStory(false);
    }
  };

  const generatedAppsScript = useMemo(() => {
    const candidateId = sheetInputId.trim() ? extractSpreadsheetId(sheetInputId.trim()) : '';
    const activeSpreadsheetId = /^[a-zA-Z0-9_-]{15,120}$/.test(candidateId)
      ? candidateId
      : settings?.spreadsheet_id || '';
    const cleanServerUrl = (appsScriptServerUrl || window.location.origin).trim().replace(/\/+$/, '');
    return generateWeddingAppsScript({
      secret: settings?.apps_script_secret || 'TOKEN_BELUM_TERSEDIA',
      serverOrigin: cleanServerUrl,
      coupleTitle: settings?.couple_title || 'Pernikahan',
      spreadsheetId: activeSpreadsheetId,
    });
  }, [
    settings?.apps_script_secret,
    settings?.couple_title,
    settings?.spreadsheet_id,
    sheetInputId,
    appsScriptServerUrl,
  ]);

  const handleCopyAppsScript = async () => {
    const ok = await copyTextSafely(generatedAppsScript);
    if (ok) {
      setCopiedScript(true);
      showToast('Kode Google Apps Script berhasil disalin.');
      window.setTimeout(() => setCopiedScript(false), 2500);
    } else {
      showToast('Gagal menyalin otomatis. Silakan klik Lihat Kode lalu salin manual.');
      setShowScriptCode(true);
    }
  };

  const handleDownloadAppsScript = () => {
    const blob = new Blob([generatedAppsScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Niskala_AutoSync_Code.gs';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('File Niskala_AutoSync_Code.gs berhasil diunduh.');
  };

  const handleTestPullEndpoint = async () => {
    if (!settings?.apps_script_secret) {
      showToast('Token Apps Script belum siap.');
      return;
    }
    setAppsScriptBusy(true);
    setAppsScriptMsg('');
    try {
      const res = await fetch(
        `/api/apps-script/pull?secret=${encodeURIComponent(settings.apps_script_secret)}`,
        {
          headers: {
            'x-apps-script-secret': settings.apps_script_secret,
          },
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `Gagal menarik data server (HTTP ${res.status}).`);
      }
      const msg = `Berhasil uji tarik data (${Array.isArray(data.guests) ? data.guests.length : 0} tamu, ${Array.isArray(data.gifts) ? data.gifts.length : 0} hadiah, ${Array.isArray(data.guestbook) ? data.guestbook.length : 0} ucapan).`;
      setAppsScriptMsg(msg);
      showToast(msg);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menguji endpoint tarik data.';
      setAppsScriptMsg(msg);
      showToast(msg);
    } finally {
      setAppsScriptBusy(false);
    }
  };

  const handleSaveAndSyncAppsScript = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!authToken) return;

    const isSheetEditable = editingSheetConn || !settings?.spreadsheet_id;
    const isScriptEditable = editingSheetConn || !settings?.apps_script_url;

    const rawSheet = sheetInputId.trim();
    let normalizedSheetId = settings?.spreadsheet_id || '';
    if (isSheetEditable) {
      if (!rawSheet) {
        const msg = 'Tempelkan Link Google Spreadsheet terlebih dahulu.';
        setAppsScriptMsg(msg);
        showToast(msg);
        return;
      }
      normalizedSheetId = extractSpreadsheetId(rawSheet);
      if (!/^[a-zA-Z0-9_-]{15,120}$/.test(normalizedSheetId)) {
        const msg =
          'Link atau ID Google Spreadsheet tidak valid. Tempelkan link lengkap https://docs.google.com/spreadsheets/d/...';
        setAppsScriptMsg(msg);
        showToast(msg);
        return;
      }
    }

    const trimmedUrl = appsScriptUrlInput.trim();
    if (isScriptEditable && !trimmedUrl) {
      const msg = 'Tempelkan URL Web App Google Apps Script terlebih dahulu.';
      setAppsScriptMsg(msg);
      showToast(msg);
      return;
    }

    setAppsScriptBusy(true);
    setAppsScriptMsg('');
    try {
      const payload: Record<string, unknown> = {
        apps_script_enabled: draftSettings?.apps_script_enabled ?? 1,
        auto_sync_sheets: 1,
      };

      if (isScriptEditable) {
        payload.apps_script_url = trimmedUrl;
      }

      if (isSheetEditable && normalizedSheetId) {
        payload.spreadsheet_id = normalizedSheetId;
        payload.spreadsheet_title = 'Google Spreadsheet Terhubung';
        payload.sheet_name = 'Data Tamu';
      }

      const saveRes = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const savedData = await saveRes.json().catch(() => ({}));
      if (!saveRes.ok) {
        throw new Error(savedData.error || 'Gagal menyimpan pengaturan Google Sheets.');
      }
      setSettings(savedData);
      setDraftSettings(savedData);
      setEditingSheetConn(false);
      if (savedData.spreadsheet_id) {
        setSheetInputId(`https://docs.google.com/spreadsheets/d/${savedData.spreadsheet_id}`);
        sheetInputInitRef.current = true;
      }
      if (savedData.apps_script_url) {
        setAppsScriptUrlInput(savedData.apps_script_url);
        appsScriptInitRef.current = true;
      }

      const syncRes = await fetch('/api/admin/apps-script/sync', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const syncData = await syncRes.json().catch(() => ({}));
      if (syncData.settings) {
        setSettings(syncData.settings);
        setDraftSettings(syncData.settings);
      }
      if (syncData.stats) setStats(syncData.stats);
      if (!syncRes.ok || !syncData.ok) {
        throw new Error(syncData.error || 'Gagal menguji koneksi ke Google Spreadsheet.');
      }
      setAppsScriptMsg(
        `Terhubung & tersinkronisasi (${guests.length} tamu, ${gifts.length} hadiah, ${guestbook.length} ucapan).`
      );
      showToast('Google Spreadsheet terhubung & langsung tersinkronisasi!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan & sinkronisasi.';
      setAppsScriptMsg(msg);
      showToast(msg);
    } finally {
      setAppsScriptBusy(false);
    }
  };

  const handleSyncAppsScriptNow = async () => {
    if (!authToken) return;
    setAppsScriptBusy(true);
    setAppsScriptMsg('');
    try {
      const syncRes = await fetch('/api/admin/apps-script/sync', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const syncData = await syncRes.json().catch(() => ({}));
      if (syncData.settings) {
        setSettings(syncData.settings);
        setDraftSettings(syncData.settings);
      }
      if (syncData.stats) setStats(syncData.stats);
      if (!syncRes.ok || !syncData.ok) {
        throw new Error(syncData.error || 'Sinkronisasi ke Apps Script gagal.');
      }
      setAppsScriptMsg(`Berhasil sinkronisasi pada ${new Date().toLocaleTimeString('id-ID')}.`);
      showToast('Seluruh data berhasil dikirim ke Google Sheets.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sinkronisasi gagal.';
      setAppsScriptMsg(msg);
      showToast(msg);
    } finally {
      setAppsScriptBusy(false);
    }
  };

  const handleRotateAppsScriptSecret = async () => {
    if (!authToken) return;
    setAppsScriptBusy(true);
    try {
      const res = await fetch('/api/admin/apps-script/rotate-secret', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui token rahasia.');
      if (data.settings) {
        setSettings(data.settings);
        setDraftSettings(data.settings);
      }
      showToast('Token baru dibuat! Salin ulang kode Apps Script lalu terapkan versi baru di Google Sheet.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui token.');
    } finally {
      setAppsScriptBusy(false);
    }
  };

  const getUniqueInviteLink = (slug: string) => {
    const cleanOrigin = window.location.origin.replace(/\/+$/, '');
    return `${cleanOrigin}/?tamu=${encodeURIComponent(slug)}`;
  };

  const copyTextSafely = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall back to execCommand below when iframe clipboard permission is restricted
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopyLink = async (guest: Guest) => {
    const link = getUniqueInviteLink(guest.slug);
    const copied = await copyTextSafely(link);
    if (copied) {
      setCopiedSlug(guest.slug);
      showToast(`Tautan unik untuk ${guest.name} disalin.`);
      window.setTimeout(() => setCopiedSlug(null), 2000);
    } else {
      showToast(`Gagal menyalin otomatis. Tautan: ?tamu=${guest.slug}`);
    }
  };

  const handleCopyWhatsAppMessage = async (guest: Guest) => {
    const link = getUniqueInviteLink(guest.slug);
    const text = buildWhatsAppInviteMessage({
      recipientName: guest.name,
      inviteLink: link,
      settings,
    });
    const copied = await copyTextSafely(text);
    showToast(
      copied
        ? `Pesan WhatsApp untuk ${guest.name} disalin.`
        : 'Browser membatasi akses clipboard otomatis.'
    );
  };

  const quickShareLink = useMemo(() => {
    const cleanOrigin = window.location.origin.replace(/\/+$/, '');
    const trimmedName = quickShareGuestName.trim();
    return trimmedName
      ? `${cleanOrigin}/?to=${encodeURIComponent(trimmedName)}`
      : `${cleanOrigin}/`;
  }, [quickShareGuestName]);

  const quickShareWaText = useMemo(() => {
    return buildWhatsAppInviteMessage({
      recipientName: quickShareGuestName.trim() || 'Bapak/Ibu/Saudara/i',
      inviteLink: quickShareLink,
      settings,
    });
  }, [quickShareGuestName, quickShareLink, settings]);

  const handleCopyGeneralWaText = async () => {
    const copied = await copyTextSafely(quickShareWaText);
    if (copied) {
      setCopiedGeneralWa(true);
      showToast('Teks undangan WhatsApp berhasil disalin!');
      window.setTimeout(() => setCopiedGeneralWa(false), 2500);
    } else {
      showToast('Browser membatasi akses clipboard otomatis.');
    }
  };

  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      const matchFilter = guestFilter === 'all' || g.rsvp_status === guestFilter;
      const q = guestSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.group_name.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
  }, [guests, guestFilter, guestSearch]);

  // Auth Gate Screen (Portal Mempelai — visually distinct dark slate studio)
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Memeriksa akses Portal Mempelai...</span>
        </div>
      </div>
    );
  }

  if (!authToken) {
    return (
      <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col items-center justify-center p-5">
        <div className="w-full max-w-md bg-[#1E293B] border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700/60">
            <button
              type="button"
              onClick={onBackToInvitation}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Undangan</span>
            </button>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
              <Lock className="w-4 h-4 text-emerald-400" />
            </div>
          </div>

          <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-400 font-semibold mb-1.5">
            Portal Mempelai
          </p>
          <h1 className="text-2xl font-semibold text-white tracking-tight mb-2">
            {needsClaim ? 'Atur Kata Sandi Mempelai' : 'Masuk Studio Manajemen'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
            {needsClaim
              ? 'Buat kata sandi pertama untuk mengelola tamu undangan, statistik kehadiran, galeri foto, peta, musik latar, dan Google Sheets.'
              : 'Khusus kedua mempelai / pengelola acara untuk memperbarui konten undangan dan memantau kehadiran tamu.'}
          </p>

          <form onSubmit={handleAdminAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">
                Kata Sandi Mempelai
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={needsClaim ? 6 : 1}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={needsClaim ? 'Minimal 6 karakter' : 'Masukkan kata sandi'}
                  className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 bg-[#0F172A] border border-slate-600 text-white rounded-xl text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsClaim && (
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1.5">
                  Konfirmasi Kata Sandi
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0F172A] border border-slate-600 text-white rounded-xl text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                />
              </div>
            )}

            {authError && (
              <p className="text-xs font-medium text-red-200 bg-red-950/60 border border-red-800 p-3 rounded-xl">
                {authError}
              </p>
            )}

            {!needsClaim && envConfigured && (
              <p className="text-[11px] text-slate-400">
                Gunakan kata sandi yang diatur pada <code className="text-slate-200">ADMIN_PASSCODE</code> di pengaturan Secrets server.
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full min-h-[44px] py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer shadow-lg shadow-emerald-950/40"
            >
              {authSubmitting
                ? 'Memproses...'
                : needsClaim
                ? 'Simpan & Buka Portal Mempelai'
                : 'Masuk Portal Mempelai'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: {
    id: AdminTab;
    label: string;
    shortLabel: string;
    desc: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[] = [
    {
      id: 'overview',
      label: 'Statistik',
      shortLabel: 'Statistik',
      desc: 'Ringkasan kehadiran & estimasi pax',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'guests',
      label: 'Tamu & Tautan',
      shortLabel: 'Tamu',
      desc: 'Daftar tamu, link personal & teks WA',
      icon: <Users className="w-4 h-4" />,
      badge: guests.length > 0 ? guests.length : undefined,
    },
    {
      id: 'gifts',
      label: 'Kirim Hadiah',
      shortLabel: 'Hadiah',
      desc: 'Rekening bank, e-wallet & kado fisik',
      icon: <Gift className="w-4 h-4" />,
      badge: gifts.length > 0 ? gifts.length : undefined,
    },
    {
      id: 'sheets',
      label: 'Google Sheets',
      shortLabel: 'Sheets',
      desc: 'Sinkronisasi cloud otomatis realtime',
      icon: <FileSpreadsheet className="w-4 h-4" />,
    },
    {
      id: 'content',
      label: 'Konten & Acara',
      shortLabel: 'Konten',
      desc: 'Nama mempelai, foto & jadwal acara',
      icon: <Pencil className="w-4 h-4" />,
    },
    {
      id: 'stories',
      label: 'Cerita Cinta',
      shortLabel: 'Cerita',
      desc: 'Titian takdir, babak waktu & foto kisah kasih',
      icon: <Heart className="w-4 h-4" />,
      badge: stories.length > 0 ? stories.length : undefined,
    },
    {
      id: 'gallery',
      label: 'Galeri Foto',
      shortLabel: 'Galeri',
      desc: 'Foto momen prewed & kenangan',
      icon: <ImageIcon className="w-4 h-4" />,
      badge: gallery.length > 0 ? gallery.length : undefined,
    },
    {
      id: 'map_music',
      label: 'Peta & Musik',
      shortLabel: 'Peta & Musik',
      desc: 'Alamat, peta lokasi & audio latar',
      icon: <MapPin className="w-4 h-4" />,
    },
    {
      id: 'guestbook',
      label: 'Buku Tamu',
      shortLabel: 'Buku Tamu',
      desc: 'Pantau & moderasi ucapan doa restu',
      icon: <MessageSquare className="w-4 h-4" />,
      badge: guestbook.length > 0 ? guestbook.length : undefined,
    },
  ];

  const attendanceRate =
    stats.total_invited > 0
      ? Math.round((stats.attending_count / stats.total_invited) * 100)
      : 0;

  return (
    <div className="min-h-[100dvh] bg-[#F1F5F9] text-slate-900 flex flex-col lg:flex-row overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:sticky lg:top-0 lg:h-[100dvh] bg-[#0F172A] text-slate-100 shrink-0 border-r border-slate-800">
        <div className="h-16 px-5 border-b border-slate-800 flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-semibold text-sm tracking-tight text-white">Portal Mempelai</span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-[13px] font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            type="button"
            onClick={onBackToInvitation}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 border border-slate-700 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Lihat Undangan</span>
          </button>
          <button
            type="button"
            onClick={() => setAuthToken(null)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950/60 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Top Header (lg only) */}
        <header className="hidden lg:flex h-16 bg-white border-b border-slate-200 px-8 items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Undangan:</span>
            <strong className="text-slate-900 font-semibold">
              {settings?.couple_title || 'Pernikahan'}
            </strong>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                exportGuestsToExcel(
                  guests,
                  stats,
                  settings?.couple_title || 'Pernikahan',
                  window.location.origin
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#1F4E3D]" />
              <span>Ekspor Excel</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportGuestsToPDF(guests, stats, settings?.couple_title || 'Pernikahan')
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-red-700" />
              <span>Ekspor PDF</span>
            </button>
          </div>
        </header>

        {/* Sticky Compact Mobile Top Bar (Mobile / Tablet) */}
        <header className="lg:hidden sticky top-0 z-40 bg-[#0F172A] border-b border-slate-800 text-slate-100 shadow-sm">
          <div className="h-14 px-3.5 sm:px-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0">
                <Lock className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase leading-none mb-0.5">
                  Portal Mempelai
                </p>
                <p className="text-xs font-semibold text-white truncate max-w-[140px] sm:max-w-[220px] leading-tight">
                  {settings?.couple_title || 'Pernikahan'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onBackToInvitation}
                className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 text-xs font-medium text-emerald-300 hover:text-white bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-800/70 rounded-lg cursor-pointer transition-all active:scale-95"
                title="Buka Pratinjau Tampilan Undangan Tamu"
              >
                <Eye className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-[11px] font-semibold">Tamu</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 rounded-lg cursor-pointer transition-all active:scale-95"
                title="Buka Menu Manajemen"
                aria-label="Buka Menu Navigasi"
              >
                <Menu className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                <span className="text-[11px]">Menu</span>
              </button>

              <button
                type="button"
                onClick={() => setAuthToken(null)}
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-red-950/40 rounded-lg cursor-pointer transition-colors"
                title="Keluar Portal Mempelai"
                aria-label="Keluar Portal"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer / Sheet */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col justify-end lg:hidden animate-in fade-in duration-200"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="bg-[#0F172A] border-t border-slate-800 rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Handle Bar */}
              <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto" />

              <div className="flex items-center justify-between pt-1">
                <div>
                  <h3 className="text-base font-semibold text-white">Menu Portal Mempelai</h3>
                  <p className="text-xs text-slate-400">Pilih menu manajemen yang ingin dibuka</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg cursor-pointer"
                  aria-label="Tutup Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Vertical List of All 8 Tabs (Non-boxy, flowing downwards) */}
              <nav aria-label="Daftar menu Portal Mempelai" className="flex flex-col divide-y divide-slate-800/70">
                {navItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-3.5 py-3.5 px-2 text-left cursor-pointer transition-colors ${
                        isActive
                          ? 'text-emerald-300'
                          : 'text-slate-200 hover:text-white active:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`shrink-0 transition-colors ${
                            isActive ? 'text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-medium truncate ${
                                isActive ? 'text-emerald-300 font-semibold' : 'text-white'
                              }`}
                            >
                              {item.label}
                            </span>
                            {isActive && (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5 leading-snug">
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.badge !== undefined && (
                          <span
                            className={`text-xs font-mono tabular-nums ${
                              isActive ? 'text-emerald-300 font-semibold' : 'text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight
                          className={`w-4 h-4 ${
                            isActive ? 'text-emerald-400' : 'text-slate-600'
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </nav>

              {/* Quick Actions List in Mobile Drawer */}
              <div className="pt-2 border-t border-slate-800 flex flex-col divide-y divide-slate-800/70">
                <button
                  type="button"
                  onClick={() => {
                    exportGuestsToExcel(
                      guests,
                      stats,
                      settings?.couple_title || 'Pernikahan',
                      window.location.origin
                    );
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between py-3 px-2 text-slate-200 hover:text-white text-sm font-medium cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-3.5">
                    <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Ekspor Excel (.xlsx)</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    exportGuestsToPDF(guests, stats, settings?.couple_title || 'Pernikahan');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between py-3 px-2 text-slate-200 hover:text-white text-sm font-medium cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-3.5">
                    <FileText className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Ekspor PDF (.pdf)</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onBackToInvitation();
                  }}
                  className="w-full flex items-center justify-between py-3 px-2 text-slate-200 hover:text-white text-sm font-medium cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-3.5">
                    <Eye className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Lihat Undangan Tamu</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthToken(null);
                  }}
                  className="w-full flex items-center justify-between py-3 px-2 text-red-300 hover:text-red-200 text-sm font-medium cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-3.5">
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Keluar Portal Mempelai</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast notification */}
        {toast && (
          <div className="fixed bottom-4 left-3.5 right-3.5 sm:left-auto sm:right-5 sm:max-w-sm z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="min-w-0 break-words">{toast}</span>
          </div>
        )}

        {/* Workspace Body */}
        <main className="flex-1 px-3.5 py-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {loadingData && !settings ? (
            <div className="py-20 text-center text-sm text-slate-500">
              Memuat data undangan...
            </div>
          ) : null}

          {/* TAB 1: OVERVIEW & STATISTICS */}
          {activeTab === 'overview' && (
            <div className="space-y-5 sm:space-y-6">
              <div>
                <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                  Statistik Kehadiran & Monitor Tamu
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                  Data tersimpan mandiri dan terbarui secara real-time.
                </p>
              </div>

              {/* 4-column KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 shadow-2xs">
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                    Total Undangan
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1.5 sm:mt-2">
                    {stats.total_invited}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 mt-1 truncate">
                    Tautan unik dibuat
                  </div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 shadow-2xs">
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                    Konfirmasi Hadir
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-[#1F4E3D] mt-1.5 sm:mt-2">
                    {stats.attending_count}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 mt-1 font-mono tabular-nums truncate">
                    {attendanceRate}% dari total
                  </div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 shadow-2xs">
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                    Estimasi Tamu
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1.5 sm:mt-2">
                    {stats.total_pax_attending}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 mt-1 truncate">
                    Total pax hadir
                  </div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 shadow-2xs">
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                    Batal / Menunggu
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1.5 sm:mt-2">
                    {stats.not_attending_count} / {stats.pending_count}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 mt-1 truncate">
                    Berhalangan · Pending
                  </div>
                </div>
              </div>

              {/* Attendance Breakdown Bar */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 mb-3">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Proporsi Konfirmasi Kehadiran
                  </h2>
                  <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-5 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5 min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#1F4E3D] whitespace-nowrap">
                        <span className="w-2 h-2 rounded-xs bg-[#1F4E3D] shrink-0" aria-hidden="true" />
                        <span>Hadir</span>
                      </span>
                      <span className="font-mono tabular-nums text-sm sm:text-xs font-semibold text-[#1F4E3D] pl-3.5 sm:pl-0">
                        <span className="hidden sm:inline">(</span>
                        {stats.attending_count}
                        <span className="hidden sm:inline">)</span>
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5 min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-red-700 whitespace-nowrap">
                        <span className="w-2 h-2 rounded-xs bg-red-600 shrink-0" aria-hidden="true" />
                        <span>Tidak Hadir</span>
                      </span>
                      <span className="font-mono tabular-nums text-sm sm:text-xs font-semibold text-red-700 pl-3.5 sm:pl-0">
                        <span className="hidden sm:inline">(</span>
                        {stats.not_attending_count}
                        <span className="hidden sm:inline">)</span>
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5 min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-amber-700 whitespace-nowrap">
                        <span className="w-2 h-2 rounded-xs bg-amber-400 shrink-0" aria-hidden="true" />
                        <span>Menunggu</span>
                      </span>
                      <span className="font-mono tabular-nums text-sm sm:text-xs font-semibold text-amber-700 pl-3.5 sm:pl-0">
                        <span className="hidden sm:inline">(</span>
                        {stats.pending_count}
                        <span className="hidden sm:inline">)</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="w-full h-2.5 sm:h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  {stats.total_invited > 0 && (
                    <>
                      <div
                        className="bg-[#1F4E3D] h-full"
                        style={{
                          width: `${(stats.attending_count / stats.total_invited) * 100}%`,
                        }}
                      />
                      <div
                        className="bg-red-600 h-full"
                        style={{
                          width: `${(stats.not_attending_count / stats.total_invited) * 100}%`,
                        }}
                      />
                      <div
                        className="bg-amber-400 h-full"
                        style={{
                          width: `${(stats.pending_count / stats.total_invited) * 100}%`,
                        }}
                      />
                    </>
                  )}
                </div>
              </div>

              {/* Quick Export & Sync Strip */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 shadow-2xs">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Ekspor Laporan & Sinkronisasi Spreadsheet
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {settings?.apps_script_url
                      ? `Terhubung otomatis ke Google Sheets · ${stats.unsynced_count} baris belum tersinkron`
                      : settings?.spreadsheet_id
                      ? `Link Spreadsheet tersimpan · ${stats.unsynced_count} baris belum tersinkron`
                      : 'Belum terhubung ke Google Sheets. Hubungkan sekali tanpa login Google agar setiap data baru tersinkronisasi otomatis.'}
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportGuestsToExcel(
                        guests,
                        stats,
                        settings?.couple_title || 'Pernikahan',
                        window.location.origin
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 sm:px-4 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0" />
                    <span>Excel (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportGuestsToPDF(guests, stats, settings?.couple_title || 'Pernikahan')
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 sm:px-4 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-red-700 shrink-0" />
                    <span>PDF (.pdf)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sheets')}
                    className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 text-xs font-medium bg-[#1F4E3D] hover:bg-[#163A2D] text-white rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                    <span>Kelola Google Sheets</span>
                  </button>
                </div>
              </div>

              {/* Recent RSVPs */}
              <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
                <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-slate-900 truncate">
                    Konfirmasi Tamu Terbaru
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('guests')}
                    className="text-xs font-medium text-[#1F4E3D] hover:underline cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] inline-flex items-center"
                  >
                    Kelola Semua<span className="hidden sm:inline">&nbsp;Tamu</span>
                  </button>
                </div>
                {guests.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-slate-500">
                    Belum ada tamu terdaftar. Tambahkan tamu untuk memantau konfirmasi kehadiran.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {guests.slice(0, 5).map((g) => (
                      <div
                        key={g.id}
                        className="px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-slate-900 truncate">
                            {g.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 truncate">
                            <span className="truncate">{g.group_name}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums shrink-0">
                              {g.rsvp_status === 'attending' ? `${g.pax_count} pax` : '—'}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-medium shrink-0 whitespace-nowrap ${statusColorClass(
                            g.rsvp_status
                          )}`}
                        >
                          {statusText(g.rsvp_status)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: GUESTS & UNIQUE LINKS */}
          {activeTab === 'guests' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                    Kelola Nama Tamu & Tautan Unik
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                    Tambahkan tamu, bagikan tautan personal, atau ekspor laporan Excel dan PDF.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportGuestsToExcel(
                        guests,
                        stats,
                        settings?.couple_title || 'Pernikahan',
                        window.location.origin
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap shadow-2xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0" />
                    <span>Ekspor Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportGuestsToPDF(guests, stats, settings?.couple_title || 'Pernikahan')
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap shadow-2xs transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-red-700 shrink-0" />
                    <span>Ekspor PDF</span>
                  </button>
                </div>
              </div>

              {/* Add Guest Form */}
              <form
                onSubmit={handleAddGuest}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end shadow-2xs"
              >
                <div className="sm:col-span-5">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nama Tamu Undangan
                  </label>
                  <input
                    type="text"
                    required
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    placeholder="Contoh: Bapak Hendra & Ibu Sari"
                    className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Kategori / Grup
                  </label>
                  <select
                    value={newGuestGroup}
                    onChange={(e) => setNewGuestGroup(e.target.value)}
                    className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                  >
                    <option value="Keluarga">Keluarga</option>
                    <option value="Sahabat">Sahabat</option>
                    <option value="Teman">Teman</option>
                    <option value="Rekan Kerja">Rekan Kerja</option>
                    <option value="VIP">VIP</option>
                    <option value="Tamu Umum">Tamu Umum</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    No. WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={newGuestPhone}
                    onChange={(e) => setNewGuestPhone(e.target.value)}
                    placeholder="0812..."
                    className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[44px] sm:min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Tambah Tamu</span>
                  </button>
                </div>
              </form>

              {/* Template Cepat Kirim & Salin Teks Undangan WhatsApp */}
              <div className="bg-emerald-50/60 border border-emerald-200/90 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-[#1F4E3D] shrink-0" />
                      <span>Kirim &amp; Salin Teks Undangan WhatsApp</span>
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Format pesan resmi siap kirim ke WhatsApp pribadi maupun grup. Kosongkan nama tamu jika ingin mengirim sebagai &ldquo;Bapak/Ibu/Saudara/i&rdquo;.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyGeneralWaText}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-2 bg-white border border-emerald-300 hover:bg-emerald-100/70 text-[#1F4E3D] text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                    >
                      {copiedGeneralWa ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{copiedGeneralWa ? 'Tersalin!' : 'Salin Teks WA'}</span>
                    </button>
                    <a
                      href={buildWhatsAppSendUrl(quickShareWaText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>Kirim ke WhatsApp</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
                  <div className="lg:col-span-4 space-y-2">
                    <label className="block text-xs font-medium text-slate-700">
                      Nama Penerima Cepat (Opsional)
                    </label>
                    <input
                      type="text"
                      value={quickShareGuestName}
                      onChange={(e) => setQuickShareGuestName(e.target.value)}
                      placeholder="Bapak/Ibu/Saudara/i"
                      className="w-full min-h-[40px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Tautan tujuan: <span className="font-mono break-all text-slate-700">{quickShareLink}</span>
                    </p>
                  </div>
                  <div className="lg:col-span-8">
                    <p className="text-[11px] font-medium text-slate-600 mb-1">
                      Pratinjau Pesan WhatsApp:
                    </p>
                    <pre className="w-full max-h-52 overflow-y-auto bg-white border border-emerald-200/80 rounded-xl p-3 text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">
                      {quickShareWaText}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Search & Segmented Filter */}
              <div className="flex flex-col sm:flex-row gap-2.5 justify-between sm:items-center">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={guestSearch}
                    onChange={(e) => setGuestSearch(e.target.value)}
                    placeholder="Cari nama tamu, grup, atau HP..."
                    className="w-full min-h-[44px] sm:min-h-[38px] pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>

                <div className="grid grid-cols-4 gap-1 p-1 bg-slate-200/80 rounded-lg w-full sm:w-auto">
                  {(
                    [
                      { id: 'all', label: `Semua (${guests.length})` },
                      { id: 'attending', label: `Hadir (${stats.attending_count})` },
                      { id: 'not_attending', label: `Batal (${stats.not_attending_count})` },
                      { id: 'pending', label: `Pending (${stats.pending_count})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGuestFilter(tab.id)}
                      className={`w-full min-h-[36px] text-center py-1.5 px-1 sm:px-2.5 text-[11px] font-medium rounded-md truncate cursor-pointer transition-all whitespace-nowrap ${
                        guestFilter === tab.id
                          ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Guest Cards (Zero Horizontal Clipping, Full Touch Targets) */}
              <div className="md:hidden space-y-2.5">
                {filteredGuests.length === 0 ? (
                  <div className="bg-white border border-slate-200/90 rounded-2xl py-8 px-4 text-center text-slate-500 text-xs shadow-2xs">
                    Belum ada data tamu yang cocok dengan filter.
                  </div>
                ) : (
                  filteredGuests.map((guest) => (
                    <div
                      key={guest.id}
                      className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-2.5 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-sm text-slate-900 leading-snug break-words">
                            {guest.name}
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <span>{guest.group_name}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {guest.rsvp_status === 'attending'
                                ? `${guest.pax_count} pax`
                                : '—'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-slate-400 break-all">
                              {guest.phone || `?tamu=${guest.slug}`}
                            </span>
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold shrink-0 whitespace-nowrap ${statusColorClass(
                            guest.rsvp_status
                          )}`}
                        >
                          {statusText(guest.rsvp_status)}
                        </span>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyWhatsAppMessage(guest)}
                            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2 text-[11px] font-semibold text-[#1F4E3D] bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/70 rounded-lg cursor-pointer transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Salin Teks WA</span>
                          </button>
                          <a
                            href={buildWhatsAppSendUrl(
                              buildWhatsAppInviteMessage({
                                recipientName: guest.name,
                                inviteLink: getUniqueInviteLink(guest.slug),
                                settings,
                              }),
                              guest.phone
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2 text-[11px] font-semibold text-white bg-[#1F4E3D] hover:bg-[#163A2D] rounded-lg cursor-pointer transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Kirim WhatsApp</span>
                          </a>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(guest)}
                            className="min-h-[38px] inline-flex items-center justify-center gap-1 px-1.5 text-[11px] font-medium text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 rounded-lg cursor-pointer transition-colors"
                          >
                            {copiedSlug === guest.slug ? (
                              <Check className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0" />
                            ) : (
                              <Link2 className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="truncate">Link</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingGuest({ ...guest })}
                            className="min-h-[38px] inline-flex items-center justify-center gap-1 px-1.5 text-[11px] font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Ubah</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                kind: 'guest',
                                id: guest.id,
                                label: guest.name,
                              })
                            }
                            className="min-h-[38px] inline-flex items-center justify-center gap-1 px-1.5 text-[11px] font-medium text-red-600 bg-red-50/70 hover:bg-red-100/70 rounded-lg cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Hapus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Desktop / Tablet Guest Table */}
              <div className="hidden md:block bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs w-full">
                <table className="w-full table-fixed border-collapse text-xs">
                  <colgroup>
                    <col className="w-[32%]" />
                    <col className="w-[15%]" />
                    <col className="w-[19%]" />
                    <col className="w-[8%]" />
                    <col className="w-[26%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-3 text-left">Nama Tamu</th>
                      <th className="py-2.5 px-2 text-left">Grup</th>
                      <th className="py-2.5 px-2 text-center">Status</th>
                      <th className="py-2.5 px-2 text-center">Pax</th>
                      <th className="py-2.5 px-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredGuests.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                          Belum ada data tamu yang cocok dengan filter.
                        </td>
                      </tr>
                    ) : (
                      filteredGuests.map((guest) => (
                        <tr key={guest.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2.5 px-3 align-middle overflow-hidden">
                            <div
                              className="font-semibold text-slate-900 text-xs leading-tight truncate"
                              title={guest.name}
                            >
                              {guest.name}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                              {guest.phone || `?tamu=${guest.slug}`}
                            </div>
                          </td>
                          <td className="py-2.5 px-2 align-middle overflow-hidden">
                            <span className="text-xs text-slate-600 font-medium truncate block">
                              {guest.group_name}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 align-middle overflow-hidden text-center">
                            <span className={`text-xs font-medium ${statusColorClass(guest.rsvp_status)}`}>
                              {statusText(guest.rsvp_status)}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 align-middle text-center font-mono tabular-nums text-xs font-semibold text-slate-700">
                            {guest.rsvp_status === 'attending' ? guest.pax_count : '—'}
                          </td>
                          <td className="py-2.5 px-3 align-middle overflow-hidden">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleCopyLink(guest)}
                                title="Salin Tautan Unik"
                                className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded cursor-pointer transition-colors"
                              >
                                {copiedSlug === guest.slug ? (
                                  <Check className="w-3.5 h-3.5 text-[#1F4E3D]" />
                                ) : (
                                  <Link2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyWhatsAppMessage(guest)}
                                title="Salin Teks Undangan WA"
                                className="p-1.5 text-[#1F4E3D] hover:bg-emerald-50 rounded cursor-pointer transition-colors"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={buildWhatsAppSendUrl(
                                  buildWhatsAppInviteMessage({
                                    recipientName: guest.name,
                                    inviteLink: getUniqueInviteLink(guest.slug),
                                    settings,
                                  }),
                                  guest.phone
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Kirim Langsung via WhatsApp"
                                className="p-1.5 text-[#1F4E3D] hover:bg-emerald-50 rounded cursor-pointer transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => setEditingGuest({ ...guest })}
                                title="Ubah Tamu"
                                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    kind: 'guest',
                                    id: guest.id,
                                    label: guest.name,
                                  })
                                }
                                title="Hapus Tamu"
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: SINGLE GOOGLE SHEETS CONNECTION (NO GOOGLE SIGN-IN REQUIRED) */}
          {activeTab === 'sheets' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                    Hubungkan Google Spreadsheet
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                    Cukup satu cara koneksi tanpa perlu login akun Google. Data tamu, RSVP, hadiah, dan buku tamu otomatis masuk ke Spreadsheet Anda 24/7.
                  </p>
                </div>
                {settings?.spreadsheet_id && (
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${settings.spreadsheet_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 rounded-lg shadow-2xs shrink-0 whitespace-nowrap transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#1F4E3D]" />
                    <span>Buka Spreadsheet</span>
                  </a>
                )}
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-2xs">
                {/* Status Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#1F4E3D] text-white">
                        <Code2 className="w-3 h-3" />
                        Sinkronisasi Otomatis 24/7
                      </span>
                      {settings?.apps_script_url ? (
                        settings.apps_script_last_status === 'error' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                            <AlertCircle className="w-3 h-3" />
                            Perlu Periksa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            Terhubung &amp; Aktif
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600">
                          Belum Dihubungkan
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 pt-1 leading-relaxed">
                      Membuat 4 tab otomatis (<strong>Ringkasan</strong>, <strong>Data Tamu</strong>, <strong>Hadiah &amp; Amplop</strong>, dan <strong>Buku Tamu</strong>) langsung di Google Spreadsheet Anda tanpa login Google.
                    </p>
                  </div>
                </div>

                {/* Step-by-Step Guide */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Cara Menghubungkan (Sekali Saja — ±1 Menit):
                  </p>
                  <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside leading-relaxed">
                    <li>
                      Buka Google Spreadsheet Anda &rarr; klik{' '}
                      <strong className="text-slate-800">Ekstensi (Extensions) &gt; Apps Script</strong>.
                    </li>
                    <li>
                      Hapus kode bawaan, klik{' '}
                      <strong className="text-slate-800">Salin Kode Apps Script</strong> di bawah, tempel ke{' '}
                      <code className="px-1 py-0.5 bg-white border border-slate-200 rounded text-[11px]">Code.gs</code>, lalu tekan <strong className="text-slate-800">Simpan (Ctrl+S)</strong>.
                    </li>
                    <li>
                      Klik <strong className="text-slate-800">Terapkan (Deploy) &gt; Deployment baru</strong> &rarr; jenis{' '}
                      <strong className="text-slate-800">Aplikasi web (Web app)</strong> &rarr;{' '}
                      <em>Jalankan sebagai</em>: <strong className="text-slate-800">Saya (Me)</strong> &rarr;{' '}
                      <em>Yang memiliki akses</em>: <strong className="text-slate-800">Siapa saja (Anyone)</strong> &rarr; <strong className="text-slate-800">Terapkan</strong>.
                    </li>
                    <li>
                      Tempel <strong className="text-slate-800">Link Google Spreadsheet</strong> &amp; <strong className="text-slate-800">URL Aplikasi web</strong> (<code className="text-[11px]">.../exec</code>) pada formulir di bawah, lalu klik simpan.
                    </li>
                  </ol>
                </div>

                {/* Copy / Download / Preview Code.gs */}
                <div className="space-y-3">
                  {/* Server URL untuk Tarik Data Apps Script */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-xs font-medium text-slate-700">
                        URL Server Undangan (dipakai di <code className="text-[11px]">Code.gs</code> saat Tarik Data dari Google Sheet)
                      </label>
                      {typeof window !== 'undefined' && window.location.hostname.startsWith('ais-dev-') && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                          Otomatis diarahkan ke Shared App URL publik
                        </span>
                      )}
                    </div>
                    <input
                      type="url"
                      value={appsScriptServerUrl}
                      onChange={(e) => setAppsScriptServerUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full min-h-[38px] px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:border-[#1F4E3D]"
                    />
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Jika memakai domain publik / Netlify sendiri atau Shared App URL, pastikan URL di atas adalah alamat publik yang bisa diakses Google Sheets (bukan URL dev privat <code className="text-[10px]">ais-dev-...</code>).
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyAppsScript}
                      className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                    >
                      {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedScript ? 'Kode Tersalin!' : 'Salin Kode Apps Script'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadAppsScript}
                      className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-medium rounded-lg cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#1F4E3D]" />
                      <span>Unduh Code.gs</span>
                    </button>

                    <button
                      type="button"
                      disabled={appsScriptBusy}
                      onClick={handleTestPullEndpoint}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-white border border-slate-300 hover:bg-emerald-50 text-slate-800 text-xs font-medium rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-[#1F4E3D] ${appsScriptBusy ? 'animate-spin' : ''}`} />
                      <span>Uji Tarik Data Server</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowScriptCode((v) => !v)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-medium rounded-lg cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{showScriptCode ? 'Sembunyikan Kode' : 'Lihat Kode Script'}</span>
                    </button>
                  </div>

                  {/* Secret token status & rotation */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <KeyRound className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0" />
                      <span className="truncate">
                        Token Rahasia:{' '}
                        <code className="font-mono text-slate-800">
                          {settings?.apps_script_secret
                            ? `${settings.apps_script_secret.slice(0, 6)}••••••${settings.apps_script_secret.slice(-4)}`
                            : 'Memuat...'}
                        </code>
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={appsScriptBusy}
                      onClick={handleRotateAppsScriptSecret}
                      className="text-[11px] font-semibold text-[#1F4E3D] hover:underline cursor-pointer shrink-0"
                    >
                      Buat Token Baru
                    </button>
                  </div>

                  {showScriptCode && (
                    <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#0F172A]">
                      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400 font-mono">
                        <span>Code.gs (Google Apps Script)</span>
                        <button
                          type="button"
                          onClick={handleCopyAppsScript}
                          className="text-emerald-400 hover:text-emerald-300 font-sans font-medium cursor-pointer"
                        >
                          {copiedScript ? 'Tersalin ✓' : 'Salin Semua'}
                        </button>
                      </div>
                      <pre className="p-3.5 text-[11px] leading-relaxed text-slate-200 font-mono overflow-x-auto max-h-80 overflow-y-auto">
                        <code>{generatedAppsScript}</code>
                      </pre>
                    </div>
                  )}
                </div>

                {/* Unified Connection Form */}
                {(() => {
                  const isSheetLocked = !editingSheetConn && Boolean(settings?.spreadsheet_id);
                  const isScriptLocked = !editingSheetConn && Boolean(settings?.apps_script_url);
                  const hasSavedConnection = Boolean(settings?.spreadsheet_id || settings?.apps_script_url);
                  const showSaveButton = !isSheetLocked || !isScriptLocked;
                  return (
                    <form onSubmit={handleSaveAndSyncAppsScript} className="space-y-4 pt-5 border-t border-slate-100">
                      {hasSavedConnection && (
                        <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
                          <span className="text-xs text-slate-600">
                            {editingSheetConn
                              ? 'Mode edit aktif — ubah Link Spreadsheet atau URL Web App lalu klik Simpan.'
                              : 'Koneksi tersimpan. Klik Ubah Koneksi jika ingin mengganti Spreadsheet atau URL Apps Script.'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingSheetConn((v) => !v)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F4E3D] hover:underline cursor-pointer shrink-0"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{editingSheetConn ? 'Batal Ubah' : 'Ubah Koneksi'}</span>
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <label className="block text-xs font-medium text-slate-700">
                              Link Google Spreadsheet
                            </label>
                            {isSheetLocked && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Tersimpan
                              </span>
                            )}
                          </div>
                          <input
                            type="text"
                            required={!isSheetLocked}
                            readOnly={isSheetLocked}
                            value={sheetInputId}
                            onChange={(e) => setSheetInputId(e.target.value)}
                            placeholder="https://docs.google.com/spreadsheets/d/..."
                            className={`w-full min-h-[42px] px-3 py-2 border rounded-lg text-xs sm:text-sm font-mono focus:outline-none ${
                              isSheetLocked
                                ? 'bg-slate-50 border-slate-200 text-slate-600 cursor-not-allowed'
                                : 'border-slate-300 focus:border-[#1F4E3D]'
                            }`}
                          />
                          <p className="text-[11px] text-slate-500 mt-1">
                            Tempel link Google Spreadsheet tujuan tempat 4 tab laporan ditulis.
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <label className="block text-xs font-medium text-slate-700">
                              URL Web App Google Apps Script
                            </label>
                            {isScriptLocked && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Tersimpan
                              </span>
                            )}
                          </div>
                          <input
                            type="url"
                            required={!isScriptLocked}
                            readOnly={isScriptLocked}
                            value={appsScriptUrlInput}
                            onChange={(e) => setAppsScriptUrlInput(e.target.value)}
                            placeholder="https://script.google.com/macros/s/.../exec"
                            className={`w-full min-h-[42px] px-3 py-2 border rounded-lg text-xs sm:text-sm font-mono focus:outline-none ${
                              isScriptLocked
                                ? 'bg-slate-50 border-slate-200 text-slate-600 cursor-not-allowed'
                                : 'border-slate-300 focus:border-[#1F4E3D]'
                            }`}
                          />
                          <p className="text-[11px] text-slate-500 mt-1">
                            Tempel URL <code className="text-[10px]">.../exec</code> hasil Deploy Apps Script (akses: Siapa saja / Anyone).
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <label className="flex items-center gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(draftSettings?.apps_script_enabled ?? 1)}
                            onChange={(e) => {
                              const val = e.target.checked ? 1 : 0;
                              if (draftSettings) {
                                setDraftSettings({ ...draftSettings, apps_script_enabled: val });
                              }
                              void handleSaveSettings({ apps_script_enabled: val });
                            }}
                            className="w-4 h-4 accent-[#1F4E3D]"
                          />
                          <span className="text-xs font-medium text-slate-800">
                            Sinkronkan otomatis setiap ada tamu, RSVP, hadiah, atau ucapan baru
                          </span>
                        </label>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {showSaveButton && (
                            <button
                              type="submit"
                              disabled={appsScriptBusy}
                              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${appsScriptBusy ? 'animate-spin' : ''}`} />
                              <span>
                                {appsScriptBusy
                                  ? 'Menyimpan & Menyinkronkan...'
                                  : editingSheetConn
                                  ? 'Simpan Perubahan & Sinkronkan'
                                  : 'Hubungkan & Sinkronkan'}
                              </span>
                            </button>
                          )}

                          {Boolean(settings?.apps_script_url) && !editingSheetConn && (
                            <button
                              type="button"
                              disabled={appsScriptBusy}
                              onClick={handleSyncAppsScriptNow}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${appsScriptBusy ? 'animate-spin' : ''}`} />
                              <span>Sinkronkan Sekarang ({guests.length} Tamu)</span>
                            </button>
                          )}
                        </div>
                      </div>

                  {/* Status Feedback */}
                  {(appsScriptMsg || settings?.apps_script_last_error || settings?.last_synced_at) && (() => {
                    const isSuccessMsg =
                      appsScriptMsg.startsWith('Terhubung') || appsScriptMsg.startsWith('Berhasil');
                    const isErrorState =
                      (appsScriptMsg && !isSuccessMsg) ||
                      (!appsScriptMsg &&
                        settings?.apps_script_last_status === 'error' &&
                        Boolean(settings?.apps_script_last_error));
                    return (
                      <div
                        className={`px-3.5 py-2.5 rounded-xl text-xs border ${
                          isErrorState
                            ? 'bg-red-50 border-red-200 text-red-800'
                            : 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        }`}
                      >
                      {appsScriptMsg ? (
                        <p className="font-medium">{appsScriptMsg}</p>
                      ) : settings?.apps_script_last_status === 'error' && settings?.apps_script_last_error ? (
                        <p className="font-medium">
                          Sinkronisasi terakhir gagal: {settings.apps_script_last_error}
                        </p>
                      ) : settings?.last_synced_at ? (
                        <p>
                          Terakhir tersinkronisasi otomatis:{' '}
                          <strong>{formatSafeDateTime(settings.last_synced_at)}</strong>
                        </p>
                      ) : null}
                      </div>
                    );
                  })()}
                    </form>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB 4: CONTENT & COUPLE DETAILS */}
          {activeTab === 'content' && draftSettings && (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                    Konten Undangan & Mempelai
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                    Ubah nama pasangan, foto sampul &amp; mempelai, kutipan doa, serta jadwal akad dan resepsi.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => handleSaveSettings()}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-[42px] px-5 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] disabled:opacity-60 text-white text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                >
                  {savingSettings ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Card A: Identitas, Sampul, Animasi Pembuka, & Kutipan */}
                <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xs">
                  <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3.5">
                    Identitas Sampul &amp; Kutipan
                  </h2>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-medium text-slate-700">
                        Label / Badge Atas Sampul (Depan Undangan)
                      </label>
                      {draftSettings.header_badge && (
                        <button
                          type="button"
                          onClick={() => setDraftSettings({ ...draftSettings, header_badge: '' })}
                          className="text-[11px] text-red-600 hover:underline cursor-pointer"
                        >
                          Hapus / Kosongkan
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={draftSettings.header_badge ?? ''}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, header_badge: e.target.value })
                      }
                      placeholder="Contoh: Walimatul 'Urs, The Wedding Of, Pernikahan Suci..."
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[11px] text-slate-500 font-medium mr-1">Contoh Cepat:</span>
                      {[
                        "Walimatul 'Urs",
                        'The Wedding Of',
                        'Pernikahan Suci',
                        'Akad & Resepsi',
                        'Pernikahan Kami',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setDraftSettings({ ...draftSettings, header_badge: preset })}
                          className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                            draftSettings.header_badge === preset
                              ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Judul Pasangan (Tampil di Sampul)
                    </label>
                    <input
                      type="text"
                      value={draftSettings.couple_title}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, couple_title: e.target.value })
                      }
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Foto Sampul Utama (URL atau Unggah)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                      <div className="w-20 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                        <ResilientImage
                          src={draftSettings.hero_image}
                          alt="Pratinjau foto sampul"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 flex gap-2">
                        <input
                          type="text"
                          value={draftSettings.hero_image}
                          onChange={(e) =>
                            setDraftSettings({ ...draftSettings, hero_image: e.target.value })
                          }
                          className="flex-1 min-w-0 min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] bg-slate-100 hover:bg-slate-200 text-xs font-medium rounded-lg cursor-pointer shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Unggah</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await handleUploadFile(f);
                              if (url) {
                                setDraftSettings((prev) =>
                                  prev ? { ...prev, hero_image: url } : prev
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Live Cover Preview Mockup */}
                  <div className="rounded-xl bg-gradient-to-b from-[#1C1917] to-[#0F172A] border border-[#D4AF37]/40 p-4 text-center text-white space-y-2 shadow-inner">
                    <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2 text-slate-300">
                      <span className="text-[#F5D77F] font-semibold flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Pratinjau Langsung Sampul Undangan</span>
                      </span>
                      <span className="text-[10px] text-slate-400">Tampilan Tamu di Layar Depan</span>
                    </div>

                    <div className="py-2 space-y-2 flex flex-col items-center">
                      {draftSettings.header_badge ? (
                        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/60 border border-[#D4AF37]/45">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F5D77F]" />
                          <p className="text-[10px] tracking-[0.24em] uppercase text-[#F5D77F] font-bold">
                            {draftSettings.header_badge}
                          </p>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F5D77F]" />
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">
                          (Badge atas disembunyikan / kosong)
                        </span>
                      )}

                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-white tracking-tight">
                        {draftSettings.couple_title || 'Nama Pasangan'}
                      </h3>
                      <p className="text-xs text-slate-300 font-medium">
                        {draftSettings.akad_date_label || 'Jadwal Acara'}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex justify-end">
                      <button
                        type="button"
                        disabled={savingSettings}
                        onClick={() => handleSaveSettings()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1F4E3D] hover:bg-[#163A2D] disabled:opacity-60 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer transition-colors"
                      >
                        <Check className="w-3.5 h-3.5 text-[#F5D77F]" />
                        <span>{savingSettings ? 'Menyimpan...' : 'Simpan Identitas Sampul'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Latar Animasi Pembuka Customizer */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-800">
                          Latar Belakang Animasi Pembuka (Foto, GIF, atau Video)
                        </label>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Opsional — ganti latar belakang animasi pembuka di bagian paling atas undangan.
                        </p>
                      </div>
                      {draftSettings.hero_video_url && (
                        <button
                          type="button"
                          disabled={savingSettings}
                          onClick={async () => {
                            setDraftSettings({ ...draftSettings, hero_video_url: '' });
                            await handleSaveSettings({ hero_video_url: '' });
                          }}
                          className="self-start sm:self-auto px-3 py-1.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Pakai Latar Bawaan
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                      <div className="w-full sm:w-20 h-16 rounded-lg overflow-hidden border border-slate-200 bg-[#0C2419] shrink-0 relative flex items-center justify-center">
                        {/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(draftSettings.hero_video_url || '') ? (
                          <video
                            src={draftSettings.hero_video_url}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (draftSettings.hero_video_url || '').includes('youtube.com') ||
                          (draftSettings.hero_video_url || '').includes('youtu.be') ? (
                          <span className="text-[10px] font-medium text-[#FFE7A3] px-1 text-center">
                            YouTube
                          </span>
                        ) : (
                          <img
                            src={
                              draftSettings.hero_video_url ||
                              '/src/assets/images/betawi_jawa_ondel_animasi_v3_1797183699970.jpg'
                            }
                            alt="Pratinjau latar animasi pembuka"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src =
                                '/src/assets/images/betawi_jawa_ondel_animasi_v3_1797183699970.jpg';
                            }}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="flex-1 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Kosong = latar bawaan (atau tempel URL)"
                          value={draftSettings.hero_video_url || ''}
                          onChange={(e) =>
                            setDraftSettings({ ...draftSettings, hero_video_url: e.target.value })
                          }
                          className="flex-1 min-w-0 min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                        />
                        <label className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[42px] bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs font-medium rounded-lg cursor-pointer shrink-0 whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingFile ? 'Mengunggah...' : 'Unggah'}</span>
                          <input
                            type="file"
                            accept="image/*,video/mp4,video/webm,video/quicktime"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await handleUploadFile(f);
                              if (url) {
                                setDraftSettings((prev) =>
                                  prev ? { ...prev, hero_video_url: url } : prev
                                );
                                await handleSaveSettings({ hero_video_url: url });
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Quote */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Kutipan / Doa Pembuka
                      </label>
                      <textarea
                        rows={3}
                        value={draftSettings.opening_quote}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, opening_quote: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Sumber Kutipan
                      </label>
                      <input
                        type="text"
                        value={draftSettings.quote_source}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, quote_source: e.target.value })
                        }
                        placeholder="Misal: QS. Ar-Rum: 21"
                        className="w-full sm:max-w-xs min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                      />
                    </div>
                  </div>
                </div>

                {/* Card B: Jadwal Akad, Resepsi & Countdown */}
                <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xs">
                  <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3.5">
                    Jadwal Rangkaian Acara
                  </h2>

                  {/* Acara 1 (default: Akad Nikah) */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1F4E3D]">
                      {draftSettings.akad_title || 'Akad Nikah'}
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Judul Acara 1
                      </label>
                      <input
                        type="text"
                        value={draftSettings.akad_title ?? 'Akad Nikah'}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, akad_title: e.target.value })
                        }
                        placeholder="Akad Nikah"
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Hari &amp; Tanggal
                      </label>
                      <input
                        type="text"
                        value={draftSettings.akad_date_label}
                        onChange={(e) => {
                          const nextDateLabel = e.target.value;
                          const syncedIso = buildEventIsoFromLabels(
                            nextDateLabel,
                            draftSettings.akad_time
                          );
                          setDraftSettings({
                            ...draftSettings,
                            akad_date_label: nextDateLabel,
                            ...(syncedIso ? { event_date_iso: syncedIso } : {}),
                          });
                        }}
                        placeholder="Minggu, 27 Desember 2026"
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Waktu Pelaksanaan
                      </label>
                      <input
                        type="text"
                        value={draftSettings.akad_time}
                        onChange={(e) => {
                          const nextTimeLabel = e.target.value;
                          const syncedIso = buildEventIsoFromLabels(
                            draftSettings.akad_date_label,
                            nextTimeLabel
                          );
                          setDraftSettings({
                            ...draftSettings,
                            akad_time: nextTimeLabel,
                            ...(syncedIso ? { event_date_iso: syncedIso } : {}),
                          });
                        }}
                        placeholder="08:00 - 10:00 WIB"
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Lokasi Akad
                      </label>
                      <input
                        type="text"
                        value={draftSettings.akad_venue}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, akad_venue: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  {/* Acara 2 (default: Resepsi Pernikahan) */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A6A3E]">
                      {draftSettings.resepsi_title || 'Resepsi Pernikahan'}
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Judul Acara 2
                      </label>
                      <input
                        type="text"
                        value={draftSettings.resepsi_title ?? 'Resepsi Pernikahan'}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, resepsi_title: e.target.value })
                        }
                        placeholder="Resepsi Pernikahan"
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Hari &amp; Tanggal
                      </label>
                      <input
                        type="text"
                        value={draftSettings.resepsi_date_label}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, resepsi_date_label: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Waktu Pelaksanaan
                      </label>
                      <input
                        type="text"
                        value={draftSettings.resepsi_time}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, resepsi_time: e.target.value })
                        }
                        placeholder="11:00 - 14:30 WIB"
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Lokasi Resepsi (Nama Gedung / Tempat)
                      </label>
                      <input
                        type="text"
                        value={draftSettings.resepsi_venue}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, resepsi_venue: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-medium text-slate-700">
                            Alamat Lengkap Lokasi
                          </label>
                          <button
                            type="button"
                            onClick={() => setActiveTab('map_music')}
                            className="text-[11px] font-medium text-[#1F4E3D] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" />
                            <span>Buka Tab Peta Lengkap</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          value={draftSettings.venue_address}
                          onChange={(e) =>
                            setDraftSettings({ ...draftSettings, venue_address: e.target.value })
                          }
                          placeholder="Nama jalan, nomor, kelurahan, kecamatan, kota"
                          className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-medium text-slate-700">
                            Tautan Alamat / Petunjuk Arah (Google Maps Link)
                          </label>
                          {draftSettings.map_directions_url && (
                            <a
                              href={draftSettings.map_directions_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold text-[#1F4E3D] hover:underline inline-flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Uji Tautan</span>
                            </a>
                          )}
                        </div>
                        <input
                          type="url"
                          value={draftSettings.map_directions_url}
                          onChange={(e) => {
                            let val = e.target.value;
                            const iframeMatch = val.match(/src=["']([^"']+)["']/i);
                            if (iframeMatch) val = iframeMatch[1];
                            setDraftSettings({ ...draftSettings, map_directions_url: val });
                          }}
                          placeholder="https://maps.app.goo.gl/... atau https://maps.google.com/?q=..."
                          className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {(() => {
                    const effectiveIso = resolveEffectiveEventIso(
                      draftSettings.event_date_iso,
                      draftSettings.akad_date_label,
                      draftSettings.akad_time
                    );
                    const dateVal = extractDateInputValue(
                      effectiveIso,
                      draftSettings.akad_date_label
                    );
                    const timeVal = extractTimeInputValue(
                      effectiveIso,
                      draftSettings.akad_time,
                      draftSettings.akad_date_label
                    );
                    const tzVal = extractTzOffset(effectiveIso, draftSettings.akad_time);
                    const targetMs = parseEventTargetTimestamp(
                      effectiveIso,
                      draftSettings.akad_date_label,
                      draftSettings.akad_time
                    );
                    const preview = computeCountdownParts(targetMs, countdownNow);

                    return (
                      <div className="pt-4 border-t border-slate-100 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                            Target Hitung Mundur
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const synced = buildEventIsoFromLabels(
                                draftSettings.akad_date_label,
                                draftSettings.akad_time
                              );
                              if (!synced) {
                                showToast(
                                  'Format Hari & Tanggal Akad belum dikenali. Gunakan pemilih tanggal di bawah.'
                                );
                                return;
                              }
                              setDraftSettings({ ...draftSettings, event_date_iso: synced });
                              showToast('Target hitung mundur disamakan dengan jadwal Akad.');
                            }}
                            className="text-[11px] font-medium text-[#1F4E3D] hover:underline"
                          >
                            Ikuti Jadwal Akad
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div className="sm:col-span-1">
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Tanggal Acara
                            </label>
                            <input
                              type="date"
                              value={dateVal}
                              onChange={(e) => {
                                if (!e.target.value) return;
                                setDraftSettings({
                                  ...draftSettings,
                                  event_date_iso: composeIsoFromPickers(
                                    e.target.value,
                                    timeVal,
                                    tzVal
                                  ),
                                });
                              }}
                              className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Jam Mulai
                            </label>
                            <input
                              type="time"
                              value={timeVal}
                              onChange={(e) => {
                                if (!e.target.value) return;
                                setDraftSettings({
                                  ...draftSettings,
                                  event_date_iso: composeIsoFromPickers(
                                    dateVal,
                                    e.target.value,
                                    tzVal
                                  ),
                                });
                              }}
                              className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">
                              Zona Waktu
                            </label>
                            <select
                              value={tzVal}
                              onChange={(e) =>
                                setDraftSettings({
                                  ...draftSettings,
                                  event_date_iso: composeIsoFromPickers(
                                    dateVal,
                                    timeVal,
                                    e.target.value as IndonesiaTzOffset
                                  ),
                                })
                              }
                              className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                            >
                              <option value="+07:00">WIB (+07)</option>
                              <option value="+08:00">WITA (+08)</option>
                              <option value="+09:00">WIT (+09)</option>
                            </select>
                          </div>
                        </div>

                        {preview.valid && !preview.isPast ? (
                          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-center justify-between gap-2 text-xs text-emerald-900">
                            <span className="font-medium">Hitung mundur berjalan:</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {preview.days}h {String(preview.hours).padStart(2, '0')}j{' '}
                              {String(preview.mins).padStart(2, '0')}m{' '}
                              {String(preview.secs).padStart(2, '0')}d
                            </span>
                          </div>
                        ) : (
                          <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                            Tanggal yang dipilih sudah lewat. Pilih tanggal mendatang agar hitung mundur berjalan di undangan.
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Card C: Profil Kedua Mempelai */}
                <div className="lg:col-span-12 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xs">
                  <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3.5">
                    Profil Kedua Mempelai &amp; Preview WhatsApp
                  </h2>

                  {/* WhatsApp Link Preview & Share Image */}
                  <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Share2 className="w-4 h-4 text-[#1F4E3D] shrink-0" />
                          <h3 className="text-xs sm:text-sm font-semibold text-slate-900">
                            Foto Kedua Mempelai di Preview Link WhatsApp
                          </h3>
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-600 mt-1 leading-relaxed">
                          Foto ini otomatis muncul besar saat tautan undangan dikirim ke chat WhatsApp. Anda bisa mengunggah foto prewedding berdua atau menggabungkan otomatis foto kedua mempelai di bawah.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={composingShareImage || uploadingFile || savingSettings}
                        onClick={() => void handleComposeCoupleShareImage(undefined, true)}
                        className="self-start sm:self-auto inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] disabled:opacity-60 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${composingShareImage ? 'animate-spin' : ''}`} />
                        <span>
                          {composingShareImage
                            ? 'Menggabungkan...'
                            : 'Gabungkan Foto Kedua Mempelai'}
                        </span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                      {/* Realistic WhatsApp Link Card Preview */}
                      <div className="lg:col-span-5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                          Simulasi Tampilan di WhatsApp
                        </p>
                        <div className="max-w-sm rounded-xl overflow-hidden border border-emerald-300/70 bg-[#DCF8C6] p-1.5 shadow-2xs">
                          <div className="rounded-lg overflow-hidden bg-white border border-black/5">
                            <div className="aspect-[1200/630] w-full bg-slate-100 overflow-hidden">
                              <ResilientImage
                                src={
                                  draftSettings.share_image ||
                                  DEFAULT_COUPLE_SHARE_IMAGE
                                }
                                alt="Pratinjau thumbnail WhatsApp"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="p-2.5 space-y-0.5 bg-[#F0F7EC]">
                              <p className="text-xs font-semibold text-slate-900 line-clamp-1">
                                Undangan Pernikahan {draftSettings.couple_title || 'Delia & Rojak'}
                              </p>
                              <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                                Assalamu&apos;alaikum Wr. Wb. Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i menghadiri pernikahan{' '}
                                {(draftSettings.bride_name || 'Delia Jeni Armandani').split(',')[0]} &amp;{' '}
                                {(draftSettings.groom_name || 'Abdul Rojak').split(',')[0]}
                                {draftSettings.akad_date_label ? ` (${draftSettings.akad_date_label})` : ''}.
                              </p>
                              <p className="text-[10px] text-slate-500 truncate pt-0.5">
                                {typeof window !== 'undefined' ? window.location.host : 'undangan-digital'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Upload / URL controls */}
                      <div className="lg:col-span-7 space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            URL Foto Berdua (atau Unggah / Gabungkan Otomatis)
                          </label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={draftSettings.share_image || ''}
                              onChange={(e) =>
                                setDraftSettings({ ...draftSettings, share_image: e.target.value })
                              }
                              placeholder={DEFAULT_COUPLE_SHARE_IMAGE}
                              className="flex-1 min-w-0 min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                            />
                            <label className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[42px] bg-white border border-slate-300 hover:bg-slate-100 text-xs font-medium rounded-lg cursor-pointer shrink-0 whitespace-nowrap">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{uploadingFile ? 'Mengunggah...' : 'Unggah Foto Berdua'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const url = await handleUploadFile(f);
                                  if (url) {
                                    setDraftSettings((prev) =>
                                      prev ? { ...prev, share_image: url } : prev
                                    );
                                    await handleSaveSettings({ share_image: url });
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          Tips: Jika Anda baru mengganti foto di atas namun WhatsApp masih menampilkan gambar lama pada tautan yang sama, tambahkan <code className="px-1 py-0.5 bg-white border border-slate-200 rounded text-[10px]">&amp;v=2</code> di belakang tautan atau gunakan tautan unik tamu baru agar WhatsApp memuat ulang foto terbaru.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Mempelai Wanita */}
                    <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-300 bg-white shrink-0">
                          <ResilientImage
                            src={draftSettings.bride_photo}
                            alt="Foto Mempelai Wanita"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                            Mempelai Wanita
                          </h3>
                          <p className="text-[11px] text-slate-500">Data nama, orang tua &amp; potret</p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          value={draftSettings.bride_name}
                          onChange={(e) =>
                            setDraftSettings({ ...draftSettings, bride_name: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Keterangan Orang Tua
                        </label>
                        <input
                          type="text"
                          value={draftSettings.bride_parents}
                          onChange={(e) =>
                            setDraftSettings({ ...draftSettings, bride_parents: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          URL Foto atau Unggah
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={draftSettings.bride_photo}
                            onChange={(e) =>
                              setDraftSettings({ ...draftSettings, bride_photo: e.target.value })
                            }
                            className="flex-1 min-w-0 min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                          />
                          <label className="inline-flex items-center justify-center px-3.5 min-h-[42px] bg-white border border-slate-300 hover:bg-slate-100 text-xs font-medium rounded-lg cursor-pointer shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const url = await handleUploadFile(f);
                                if (url) {
                                  setDraftSettings((prev) =>
                                    prev ? { ...prev, bride_photo: url } : prev
                                  );
                                  if (isAutoManagedShareImage(draftSettings.share_image)) {
                                    await handleComposeCoupleShareImage({ bridePhoto: url }, true);
                                  }
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Mempelai Pria */}
                    <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-300 bg-white shrink-0">
                          <ResilientImage
                            src={draftSettings.groom_photo}
                            alt="Foto Mempelai Pria"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                            Mempelai Pria
                          </h3>
                          <p className="text-[11px] text-slate-500">Data nama, orang tua &amp; potret</p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          value={draftSettings.groom_name}
                          onChange={(e) =>
                            setDraftSettings({ ...draftSettings, groom_name: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Keterangan Orang Tua
                        </label>
                        <input
                          type="text"
                          value={draftSettings.groom_parents}
                          onChange={(e) =>
                            setDraftSettings({ ...draftSettings, groom_parents: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          URL Foto atau Unggah
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={draftSettings.groom_photo}
                            onChange={(e) =>
                              setDraftSettings({ ...draftSettings, groom_photo: e.target.value })
                            }
                            className="flex-1 min-w-0 min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                          />
                          <label className="inline-flex items-center justify-center px-3.5 min-h-[42px] bg-white border border-slate-300 hover:bg-slate-100 text-xs font-medium rounded-lg cursor-pointer shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const url = await handleUploadFile(f);
                                if (url) {
                                  setDraftSettings((prev) =>
                                    prev ? { ...prev, groom_photo: url } : prev
                                  );
                                  if (isAutoManagedShareImage(draftSettings.share_image)) {
                                    await handleComposeCoupleShareImage({ groomPhoto: url }, true);
                                  }
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CERITA CINTA (OUR STORY) */}
          {activeTab === 'stories' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                    Kelola Cerita Cinta (Kisah Dua Hati)
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                    Ketik langsung cerita cinta dan unggah 1 foto utama yang tampil di halaman undangan. Perubahan langsung tersimpan begitu Anda menekan Simpan.
                  </p>
                </div>
                <span className="self-start sm:self-auto inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#1F4E3D] shrink-0">
                  1 Cerita Utama Tampil
                </span>
              </div>

              {/* Editor Utama Cerita Cinta yang Tampil di Undangan */}
              <form
                onSubmit={handleSavePrimaryStory}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-[#1F4E3D]" />
                    <h2 className="text-sm font-semibold text-slate-900">
                      Cerita Cinta &amp; Foto Utama (Tampil di Undangan)
                    </h2>
                  </div>
                  <button
                    type="submit"
                    disabled={savingStory || uploadingStoryPhoto}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs font-semibold rounded-xl cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {savingStory ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5 text-[#F5D77F]" />
                    )}
                    <span>{savingStory ? 'Menyimpan...' : 'Simpan Cerita Cinta'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Waktu / Label Momen (Opsional)
                    </label>
                    <input
                      type="text"
                      value={primaryStoryDraft.date_label}
                      onChange={(e) =>
                        setPrimaryStoryDraft({ ...primaryStoryDraft, date_label: e.target.value })
                      }
                      placeholder="Contoh: Perjalanan Cinta Kami · 2021 – 2026"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Judul Cerita Cinta
                    </label>
                    <input
                      type="text"
                      value={primaryStoryDraft.title}
                      onChange={(e) =>
                        setPrimaryStoryDraft({ ...primaryStoryDraft, title: e.target.value })
                      }
                      placeholder="Contoh: Menyatukan Dua Hati, Mengarungi Bahtera Bahagia"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-700">
                      Foto Cerita Cinta (1 Foto Proporsional Asli)
                    </label>
                    {primaryStoryDraft.image_url.trim() && (
                      <button
                        type="button"
                        onClick={() => setPrimaryStoryDraft({ ...primaryStoryDraft, image_url: '' })}
                        className="text-[11px] text-red-600 hover:underline cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-start">
                    {primaryStoryDraft.image_url.trim() && (
                      <div className="w-full sm:w-44 max-h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center p-1">
                        <ResilientImage
                          src={primaryStoryDraft.image_url}
                          alt="Pratinjau foto cerita cinta"
                          className="w-auto max-w-full max-h-40 object-contain rounded-lg"
                        />
                      </div>
                    )}
                    <div className="flex-1 flex flex-col gap-2">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={primaryStoryDraft.image_url}
                          onChange={(e) =>
                            setPrimaryStoryDraft({ ...primaryStoryDraft, image_url: e.target.value })
                          }
                          placeholder="Tempel URL foto atau klik Unggah Foto di samping"
                          className="flex-1 min-w-0 min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                        />
                        <label className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0">
                          {uploadingStoryPhoto ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{uploadingStoryPhoto ? 'Mengunggah...' : 'Unggah Foto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingStoryPhoto}
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              if (!f) return;
                              setUploadingStoryPhoto(true);
                              try {
                                const url = await handleUploadFile(f);
                                if (url) {
                                  setPrimaryStoryDraft((prev) => ({ ...prev, image_url: url }));
                                  showToast('Foto terunggah. Klik "Simpan Cerita Cinta" untuk menyimpan ke undangan.');
                                }
                              } finally {
                                setUploadingStoryPhoto(false);
                              }
                            }}
                          />
                        </label>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Ukuran &amp; rasio foto yang Anda kirim akan otomatis dipertahankan utuh tanpa terpotong di undangan.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Untaian Kisah Cerita Cinta
                  </label>
                  <textarea
                    rows={5}
                    value={primaryStoryDraft.story}
                    onChange={(e) =>
                      setPrimaryStoryDraft({ ...primaryStoryDraft, story: e.target.value })
                    }
                    placeholder="Ketik cerita cinta Anda berdua di sini..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm leading-relaxed resize-y focus:outline-none focus:border-[#1F4E3D]"
                  />
                </div>

                <div className="flex items-center justify-end pt-2 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={savingStory || uploadingStoryPhoto}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs font-semibold rounded-xl cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {savingStory ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5 text-[#F5D77F]" />
                    )}
                    <span>{savingStory ? 'Menyimpan...' : 'Simpan Cerita Cinta'}</span>
                  </button>
                </div>
              </form>

              {/* Arsip / Daftar Versi Cerita (Jika Ingin Menyimpan Cadangan) */}
              {stories.length > 1 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Daftar Cerita Tersimpan ({stories.length})
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {stories.map((item, idx) => (
                      <div
                        key={item.id}
                        className={`bg-white border rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between space-y-3 ${
                          idx === 0 ? 'border-emerald-300 ring-1 ring-emerald-200/70' : 'border-slate-200/90'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {item.image_url && (
                            <div className="w-24 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                              <ResilientImage
                                src={item.image_url}
                                alt={item.title}
                                className="w-full h-full object-contain"
                              />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              {idx === 0 && (
                                <span className="inline-block px-2 py-0.5 rounded-full bg-[#1F4E3D] text-[10px] font-semibold text-white">
                                  Sedang Tampil
                                </span>
                              )}
                              {item.date_label && (
                                <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-semibold text-[#1F4E3D] border border-emerald-200">
                                  {item.date_label}
                                </span>
                              )}
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 truncate">
                              {item.title}
                            </h4>
                            <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                              {item.story}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryStory(item)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#1F4E3D] hover:bg-[#163A2D] rounded-lg cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Tampilkan di Undangan</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingStory(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                kind: 'stories',
                                id: item.id,
                                label: item.title,
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Modal Edit Cerita */}
              {editingStory && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="font-semibold text-slate-900 text-sm">Edit Cerita Cinta</h3>
                      <button
                        type="button"
                        onClick={() => setEditingStory(null)}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <form onSubmit={handleUpdateStory} className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Waktu / Label Momen
                        </label>
                        <input
                          type="text"
                          value={editingStory.date_label}
                          onChange={(e) =>
                            setEditingStory({ ...editingStory, date_label: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Judul Cerita
                        </label>
                        <input
                          type="text"
                          value={editingStory.title}
                          onChange={(e) =>
                            setEditingStory({ ...editingStory, title: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Foto Cerita Cinta (URL atau Unggah)
                        </label>
                        {editingStory.image_url?.trim() && (
                          <div className="mb-2 w-full max-h-40 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center p-1">
                            <ResilientImage
                              src={editingStory.image_url}
                              alt="Pratinjau foto"
                              className="w-auto max-w-full max-h-36 object-contain"
                            />
                          </div>
                        )}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editingStory.image_url}
                            onChange={(e) =>
                              setEditingStory({ ...editingStory, image_url: e.target.value })
                            }
                            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                          <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-medium rounded-lg cursor-pointer shrink-0">
                            {uploadingStoryPhoto ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                            <span>Unggah</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingStoryPhoto}
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                e.target.value = '';
                                if (!f) return;
                                setUploadingStoryPhoto(true);
                                try {
                                  const url = await handleUploadFile(f);
                                  if (url) setEditingStory((prev) => (prev ? { ...prev, image_url: url } : prev));
                                } finally {
                                  setUploadingStoryPhoto(false);
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Untaian Kisah Cerita
                        </label>
                        <textarea
                          rows={4}
                          value={editingStory.story}
                          onChange={(e) =>
                            setEditingStory({ ...editingStory, story: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-y"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setEditingStory(null)}
                          className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={savingStory || uploadingStoryPhoto}
                          className="px-4 py-2 text-xs font-semibold text-white bg-[#1F4E3D] hover:bg-[#183d30] rounded-lg disabled:opacity-50"
                        >
                          {savingStory ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: GALLERY */}
          {activeTab === 'gallery' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                    Kelola Galeri Foto
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                    Unggah foto satu per satu dari perangkat Anda atau tambahkan melalui tautan URL. Tidak ada batas jumlah foto.
                  </p>
                </div>
                <span className="self-start sm:self-auto inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#1F4E3D] shrink-0">
                  {gallery.length} Foto Tersimpan
                </span>
              </div>

              <form
                onSubmit={handleAddGalleryItem}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  {newPhotoUrl.trim() && (
                    <div className="w-20 h-14 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                      <ResilientImage
                        src={newPhotoUrl}
                        alt="Pratinjau foto baru"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      URL Gambar atau Unggah Berkas Lokal
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        required
                        value={newPhotoUrl}
                        onChange={(e) => setNewPhotoUrl(e.target.value)}
                        placeholder="https://... atau klik Unggah Foto"
                        className="flex-1 min-w-0 min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                      <label className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-medium rounded-lg cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>{uploadingFile ? 'Mengunggah...' : 'Unggah Foto'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await handleUploadFile(f);
                            if (url) setNewPhotoUrl(url);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={!newPhotoUrl.trim() || uploadingFile}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-5 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Tambah ke Galeri</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {gallery.length === 0 ? (
                <div className="bg-white border border-slate-200/90 rounded-2xl p-12 text-center text-sm text-slate-500">
                  Belum ada foto di galeri. Unggah foto pertama di atas.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {gallery.map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col shadow-2xs"
                    >
                      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                        <ResilientImage
                          src={item.image_url}
                          alt={`Foto galeri ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/65 text-white text-[10px] font-mono">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="p-3">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'gallery',
                              id: item.id,
                              label: `Foto #${idx + 1}`,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1.5 w-full py-2 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus Foto</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: MAP & BACKGROUND MUSIC */}
          {activeTab === 'map_music' && draftSettings && (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                    Peta Lokasi &amp; Musik Latar
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                    Sesuaikan alamat, tautan petunjuk arah Google Maps, serta lagu latar undangan.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => handleSaveSettings()}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-[42px] px-5 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] disabled:opacity-60 text-white text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                >
                  {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                {/* Map Settings */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#1F4E3D]" />
                      <span>Peta &amp; Tautan Lokasi Acara</span>
                    </h2>
                    <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Akurat &amp; Langsung Tersambung
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Alamat Lengkap Lokasi
                    </label>
                    <input
                      type="text"
                      value={draftSettings.venue_address}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, venue_address: e.target.value })
                      }
                      placeholder="Contoh: Gedung Sasana Kriya, Jl. TMII Raya, Cipayung, Jakarta Timur"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Nama gedung, jalan, dan kota lokasi acara pernikahan.
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-medium text-slate-700">
                        Tautan Alamat / Petunjuk Arah (Google Maps Link)
                      </label>
                      {draftSettings.map_directions_url && (
                        <a
                          href={draftSettings.map_directions_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F4E3D] hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Uji Tautan di Tab Baru</span>
                        </a>
                      )}
                    </div>
                    <input
                      type="url"
                      value={draftSettings.map_directions_url}
                      onChange={(e) => {
                        let val = e.target.value;
                        const match = val.match(/src=["']([^"']+)["']/i);
                        if (match) val = match[1];
                        setDraftSettings({ ...draftSettings, map_directions_url: val });
                      }}
                      placeholder="https://maps.app.goo.gl/... atau https://maps.google.com/?q=..."
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mt-1.5">
                      <p className="text-[11px] text-slate-500">
                        Tempelkan link share Google Maps. Tombol &ldquo;Buka Petunjuk Arah Google Maps&rdquo; pada undangan akan langsung membuka link ini.
                      </p>
                      {draftSettings.venue_address && !draftSettings.map_directions_url && (
                        <button
                          type="button"
                          onClick={() => {
                            const generated = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(draftSettings.venue_address)}`;
                            setDraftSettings({ ...draftSettings, map_directions_url: generated });
                            showToast('Tautan Google Maps otomatis dibuat dari alamat.');
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1F4E3D] hover:underline cursor-pointer"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>Buat tautan otomatis dari alamat</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      URL Embed Peta Kustom (Opsional)
                    </label>
                    <input
                      type="text"
                      value={draftSettings.map_embed_url}
                      onChange={(e) => {
                        let val = e.target.value;
                        const match = val.match(/src=["']([^"']+)["']/i);
                        if (match) val = match[1];
                        setDraftSettings({ ...draftSettings, map_embed_url: val });
                      }}
                      placeholder="https://www.google.com/maps/embed?pb=... (opsional, jika punya kode sematkan Google Maps)"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Bisa dikosongkan. Jika kosong, peta akan otomatis menampilkan lokasi berdasarkan alamat di atas.
                    </p>
                  </div>

                  {/* Live Interactive Map Preview */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Pratinjau Peta Interaktif</span>
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        Tampilan di Undangan Tamu
                      </span>
                    </div>
                    <div className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative shadow-inner">
                      <iframe
                        src={
                          draftSettings.map_embed_url ||
                          `https://maps.google.com/maps?q=${encodeURIComponent(
                            draftSettings.venue_address || draftSettings.resepsi_venue || 'Jakarta'
                          )}&t=&z=15&ie=UTF8&iwloc=&output=embed`
                        }
                        title="Pratinjau Peta Lokasi"
                        className="w-full h-full border-0"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>

                {/* Music Settings */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
                  <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3.5">
                    <Music className="w-4 h-4 text-[#1F4E3D]" />
                    <span>Musik Latar Undangan</span>
                  </h2>

                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl w-full">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings({ ...draftSettings, music_mode: 'builtin' })
                      }
                      className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap truncate transition-all ${
                        draftSettings.music_mode === 'builtin'
                          ? 'bg-white text-slate-900 shadow-xs font-semibold'
                          : 'text-slate-600'
                      }`}
                    >
                      Piano Klasik Bawaan
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings({ ...draftSettings, music_mode: 'custom' })
                      }
                      className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap truncate transition-all ${
                        draftSettings.music_mode === 'custom'
                          ? 'bg-white text-slate-900 shadow-xs font-semibold'
                          : 'text-slate-600'
                      }`}
                    >
                      Lagu Kustom (MP3)
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Judul Lagu yang Ditampilkan
                    </label>
                    <input
                      type="text"
                      value={draftSettings.music_title}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, music_title: e.target.value })
                      }
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>

                  {draftSettings.music_mode === 'custom' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        URL Berkas Audio (.mp3 / .ogg / .wav) atau Unggah
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={draftSettings.music_url}
                          onChange={(e) =>
                            setDraftSettings({ ...draftSettings, music_url: e.target.value })
                          }
                          placeholder="https://... atau klik Unggah Audio"
                          className="flex-1 min-w-0 min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                        <label className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-medium rounded-lg cursor-pointer shrink-0">
                          <Upload className="w-4 h-4" />
                          <span>{uploadingFile ? 'Mengunggah...' : 'Unggah Audio'}</span>
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await handleUploadFile(f);
                              if (url) {
                                setDraftSettings((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        music_mode: 'custom',
                                        music_url: url,
                                        music_title:
                                          prev.music_title || f.name.replace(/\.[^/.]+$/, ''),
                                      }
                                    : prev
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          weddingAudio.configure(draftSettings.music_mode, draftSettings.music_url);
                          if (!previewPlaying) {
                            await weddingAudio.play();
                            weddingAudio.setMuted(false);
                            setPreviewPlaying(true);
                            setPreviewMuted(false);
                          } else {
                            weddingAudio.stop();
                            setPreviewPlaying(false);
                          }
                        } catch {
                          showToast('Gagal memutar pratinjau audio.');
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      {previewPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      <span>{previewPlaying ? 'Hentikan Pratinjau Audio' : 'Uji Putar Musik'}</span>
                    </button>
                    {previewPlaying && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = !previewMuted;
                          setPreviewMuted(next);
                          weddingAudio.setMuted(next);
                        }}
                        className="min-h-[42px] px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        {previewMuted ? 'Nyalakan Suara' : 'Matikan Suara'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: KIRIM HADIAH (GIFT ACCOUNTS & INCOMING CONFIRMATIONS) */}
          {activeTab === 'gifts' && (
            <div className="space-y-5 sm:space-y-6">
              <div>
                <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                  Kelola Kirim Hadiah & Tanda Kasih
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                  Atur nomor rekening bank, dompet digital, alamat pengiriman kado fisik, dan pantau konfirmasi hadiah dari tamu.
                </p>
              </div>

              {/* Summary KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs">
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500">Total Konfirmasi</div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1.5 sm:mt-2">
                    {gifts.length}
                  </div>
                </div>
                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs">
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500">Kado Fisik</div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1.5 sm:mt-2">
                    {gifts.filter((g) => g.gift_type === 'kado').length}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs">
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500">Total Nominal Transfer</div>
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#1F4E3D] mt-1.5 sm:mt-2 truncate">
                    Rp{' '}
                    {gifts
                      .filter((g) => g.gift_type === 'transfer')
                      .reduce((sum, g) => sum + (Number(g.amount) || 0), 0)
                      .toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Add Gift Account Form */}
              <form
                onSubmit={handleAddGiftAccount}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs"
              >
                <h2 className="text-sm font-semibold text-slate-900 pb-3 border-b border-slate-100">
                  Tambah Rekening / Dompet Digital / Alamat Kado
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Jenis</label>
                    <select
                      value={newGiftType}
                      onChange={(e) => setNewGiftType(e.target.value as GiftAccountType)}
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    >
                      <option value="bank">Transfer Bank</option>
                      <option value="ewallet">Dompet Digital</option>
                      <option value="address">Alamat Kado Fisik</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Bank / Platform / Label
                    </label>
                    <input
                      type="text"
                      required
                      value={newGiftProvider}
                      onChange={(e) => setNewGiftProvider(e.target.value)}
                      placeholder="Contoh: Bank Mandiri"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {newGiftType === 'address' ? 'Alamat Lengkap' : 'No. Rekening / HP'}
                    </label>
                    <input
                      type="text"
                      required
                      value={newGiftNumber}
                      onChange={(e) => setNewGiftNumber(e.target.value)}
                      placeholder={
                        newGiftType === 'address' ? 'Jl. Mawar No. 10...' : '137000...'
                      }
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Atas Nama / Penerima
                    </label>
                    <input
                      type="text"
                      required
                      value={newGiftHolder}
                      onChange={(e) => setNewGiftHolder(e.target.value)}
                      placeholder="Nama pemilik rekening"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 items-end">
                  <div className="flex-1 w-full">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Catatan Singkat (Opsional)
                    </label>
                    <input
                      type="text"
                      value={newGiftNotes}
                      onChange={(e) => setNewGiftNotes(e.target.value)}
                      placeholder="Contoh: Cabang Jakarta / Patokan rumah pagar putih"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-1.5 px-5 py-2 bg-[#1F4E3D] hover:bg-[#163A2D] text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Simpan Tujuan Hadiah</span>
                  </button>
                </div>
              </form>

              {/* List of Gift Accounts */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {giftAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs"
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                        {acc.type === 'bank'
                          ? 'Transfer Bank'
                          : acc.type === 'ewallet'
                          ? 'Dompet Digital'
                          : 'Alamat Kado Fisik'}
                      </span>
                      <h3 className="text-base font-semibold text-slate-900">{acc.provider}</h3>
                      <p className="text-sm font-mono text-slate-800 break-words">
                        {acc.account_number}
                      </p>
                      <p className="text-xs text-slate-600">a.n. {acc.account_holder}</p>
                      {acc.notes && <p className="text-xs text-slate-400">{acc.notes}</p>}
                    </div>
                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setEditingGiftAcc({ ...acc })}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            kind: 'gift_account',
                            id: acc.id,
                            label: `${acc.provider} (${acc.account_holder})`,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Incoming Gift Confirmations Table */}
              <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/60">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Konfirmasi Hadiah Masuk dari Tamu
                  </h2>
                </div>
                {gifts.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    Belum ada konfirmasi hadiah masuk dari tamu undangan.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {gifts.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 sm:p-5 flex items-start justify-between gap-3 sm:gap-4"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                            <span className="font-semibold text-sm text-slate-900 break-words">
                              {item.sender_name}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-emerald-700">
                              {item.gift_type === 'kado' ? 'Kado Fisik' : 'Transfer Digital'}
                            </span>
                            {item.gift_type === 'transfer' && item.amount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono font-semibold text-slate-900">
                                  Rp {Number(item.amount).toLocaleString('id-ID')}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <time className="font-mono tabular-nums">
                              {formatSafeDateTime(item.created_at)}
                            </time>
                          </div>
                          {item.target_account && (
                            <p className="text-xs text-slate-600 break-words">
                              Tujuan: <span className="font-medium">{item.target_account}</span>
                            </p>
                          )}
                          {item.message && (
                            <p className="text-sm text-slate-700 leading-relaxed break-words">{item.message}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'gift',
                              id: item.id,
                              label: `konfirmasi hadiah dari ${item.sender_name}`,
                            })
                          }
                          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                          title="Hapus catatan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: GUESTBOOK MODERATION */}
          {activeTab === 'guestbook' && (() => {
            const q = guestbookSearch.trim().toLowerCase();
            const filteredEntries = q
              ? guestbook.filter(
                  (e) =>
                    e.sender_name.toLowerCase().includes(q) ||
                    e.message.toLowerCase().includes(q)
                )
              : guestbook;
            return (
              <div className="space-y-5 sm:space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                      Moderasi Buku Tamu Real-Time
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                      Pantau dan kelola ucapan serta doa restu yang dikirimkan oleh {guestbook.length} tamu.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={guestbookSearch}
                      onChange={(e) => setGuestbookSearch(e.target.value)}
                      placeholder="Cari pengirim atau ucapan..."
                      className="w-full min-h-[40px] pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#1F4E3D]"
                    />
                  </div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl divide-y divide-slate-100 shadow-2xs overflow-hidden">
                  {filteredEntries.length === 0 ? (
                    <div className="p-12 text-center text-sm text-slate-500">
                      {q ? 'Tidak ada ucapan yang cocok dengan pencarian.' : 'Belum ada ucapan di buku tamu.'}
                    </div>
                  ) : (
                    filteredEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-4 sm:p-5 flex items-start justify-between gap-3 sm:gap-4 hover:bg-slate-50/60 transition-colors"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                            <span className="font-semibold text-sm text-slate-900 break-words">
                              {entry.sender_name}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className={statusColorClass(entry.attendance_status)}>
                              {statusText(entry.attendance_status)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <time className="font-mono tabular-nums">
                              {formatSafeDateTime(entry.created_at)}
                            </time>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed break-words">{entry.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'guestbook',
                              id: entry.id,
                              label: `ucapan dari ${entry.sender_name}`,
                            })
                          }
                          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0 transition-colors"
                          title="Hapus ucapan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}
        </main>
      </div>

      {/* Edit Gift Account Modal */}
      {editingGiftAcc && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3.5 sm:p-4">
          <form
            onSubmit={handleUpdateGiftAccount}
            className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-slate-900">Ubah Tujuan Hadiah</h3>
              <button
                type="button"
                onClick={() => setEditingGiftAcc(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Jenis</label>
              <select
                value={editingGiftAcc.type}
                onChange={(e) =>
                  setEditingGiftAcc({
                    ...editingGiftAcc,
                    type: e.target.value as GiftAccountType,
                  })
                }
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option value="bank">Transfer Bank</option>
                <option value="ewallet">Dompet Digital</option>
                <option value="address">Alamat Kado Fisik</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bank / Platform / Label
              </label>
              <input
                type="text"
                required
                value={editingGiftAcc.provider}
                onChange={(e) =>
                  setEditingGiftAcc({ ...editingGiftAcc, provider: e.target.value })
                }
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nomor Rekening / HP / Alamat Lengkap
              </label>
              <input
                type="text"
                required
                value={editingGiftAcc.account_number}
                onChange={(e) =>
                  setEditingGiftAcc({ ...editingGiftAcc, account_number: e.target.value })
                }
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Atas Nama / Penerima
              </label>
              <input
                type="text"
                required
                value={editingGiftAcc.account_holder}
                onChange={(e) =>
                  setEditingGiftAcc({ ...editingGiftAcc, account_holder: e.target.value })
                }
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Catatan</label>
              <input
                type="text"
                value={editingGiftAcc.notes}
                onChange={(e) => setEditingGiftAcc({ ...editingGiftAcc, notes: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingGiftAcc(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#1F4E3D] text-white rounded-lg hover:bg-[#163A2D] cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Guest Modal */}
      {editingGuest && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3.5 sm:p-4">
          <form
            onSubmit={handleUpdateGuest}
            className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-slate-900">Ubah Data Tamu</h3>
              <button
                type="button"
                onClick={() => setEditingGuest(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Tamu</label>
              <input
                type="text"
                required
                value={editingGuest.name}
                onChange={(e) => setEditingGuest({ ...editingGuest, name: e.target.value })}
                className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Grup</label>
                <input
                  type="text"
                  value={editingGuest.group_name}
                  onChange={(e) =>
                    setEditingGuest({ ...editingGuest, group_name: e.target.value })
                  }
                  className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">No. HP/WA</label>
                <input
                  type="text"
                  value={editingGuest.phone}
                  onChange={(e) => setEditingGuest({ ...editingGuest, phone: e.target.value })}
                  className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status Kehadiran
                </label>
                <select
                  value={editingGuest.rsvp_status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as RsvpStatus;
                    setEditingGuest({
                      ...editingGuest,
                      rsvp_status: nextStatus,
                      pax_count:
                        nextStatus === 'attending'
                          ? Math.max(1, editingGuest.pax_count || 1)
                          : 0,
                    });
                  }}
                  className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="pending">Belum Konfirmasi</option>
                  <option value="attending">Hadir</option>
                  <option value="not_attending">Tidak Hadir</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jumlah Pax
                </label>
                <input
                  type="number"
                  min={editingGuest.rsvp_status === 'attending' ? 1 : 0}
                  max={10}
                  disabled={editingGuest.rsvp_status !== 'attending'}
                  value={editingGuest.rsvp_status === 'attending' ? editingGuest.pax_count : 0}
                  onChange={(e) =>
                    setEditingGuest({
                      ...editingGuest,
                      pax_count: Math.max(0, Math.min(10, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full min-h-[44px] sm:min-h-[42px] px-3 py-2 border border-slate-300 rounded-lg text-sm disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingGuest(null)}
                className="min-h-[42px] px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-4 py-2 text-xs font-semibold bg-[#1F4E3D] text-white rounded-lg hover:bg-[#163A2D] cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3.5 sm:p-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Konfirmasi Hapus</h3>
            <p className="text-sm text-slate-600 break-words leading-relaxed">
              Apakah Anda yakin ingin menghapus <strong>{confirmDelete.label}</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="min-h-[42px] px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteDelete}
                className="min-h-[42px] px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 cursor-pointer transition-colors"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
