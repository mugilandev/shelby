import React, { useState } from 'react';
import {
  Settings as SettingsIcon, Bell, Globe, Database,
  Trash2, ShieldAlert, Download, FileText, CheckCircle2
} from 'lucide-react';
import { db, auth } from '@/lib/firebase';
import {
  collection, getDocs, query, where, doc, writeBatch
} from 'firebase/firestore';
import { useAuthStore } from '@/store/authStore';
import { deleteUser } from 'firebase/auth';
import GlassCard from '@/components/ui/GlassCard';
import toast from 'react-hot-toast';
import { useLanguageStore, LANGUAGE_OPTIONS, LangCode } from '@/store/languageStore';
import { pushNotification } from '@/store/notificationStore';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function objectToCSVRow(obj: Record<string, unknown>, headers: string[]): string {
  return headers.map(h => {
    const val = obj[h];
    if (val === null || val === undefined) return '';
    const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  }).join(',');
}

function devicesToCSV(devices: Record<string, unknown>[]): string {
  if (!devices.length) return '';
  const headers = Array.from(new Set(devices.flatMap(d => Object.keys(d))));
  const rows = [headers.join(','), ...devices.map(d => objectToCSVRow(d, headers))];
  return rows.join('\n');
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Settings() {
  const { user } = useAuthStore();
  const { lang, setLang, t } = useLanguageStore();

  const [emailAlerts, setEmailAlerts]   = useState(true);
  const [criticalPush, setCriticalPush] = useState(true);
  const [exporting, setExporting]       = useState<null | 'json' | 'csv'>(null);
  const [deleting, setDeleting]         = useState(false);
  const [langSaved, setLangSaved]       = useState(false);

  // ── Save language ─────────────────────────────────────────────────────────
  const handleSaveLanguage = (code: LangCode) => {
    setLang(code);
    setLangSaved(true);
    toast.success(t('settings.languageSaved'));
    setTimeout(() => setLangSaved(false), 2500);
  };

  // ── Collect data (Firestore + localStorage fallback) ──────────────────────
  const collectData = async () => {
    if (!user) return { devices: [], predictions: [] };

    let deviceList: unknown[] = [];
    let predictionList: unknown[] = [];

    // Devices
    try {
      const snap = await getDocs(
        query(collection(db, 'devices'), where('ownerUid', '==', user.uid))
      );
      deviceList = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch {
      const local = localStorage.getItem(`devices_${user.uid}`);
      if (local) deviceList = JSON.parse(local);
    }

    // Predictions
    try {
      const snap = await getDocs(
        query(collection(db, 'predictions'), where('ownerUid', '==', user.uid))
      );
      predictionList = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch {
      const local = localStorage.getItem(`predictions_${user.uid}`);
      if (local) predictionList = JSON.parse(local);
    }

    return { devices: deviceList, predictions: predictionList };
  };

  // ── Export JSON ───────────────────────────────────────────────────────────
  const handleExportJSON = async () => {
    if (!user) return;
    setExporting('json');
    try {
      const { devices, predictions } = await collectData();
      const payload = {
        exportedAt: new Date().toISOString(),
        user: { uid: user.uid, name: user.name, email: user.email },
        devices,
        predictions,
      };
      triggerDownload(
        JSON.stringify(payload, null, 2),
        `PredictX_Backup_${user.uid.slice(0, 6)}_${Date.now()}.json`,
        'application/json'
      );
      toast.success(t('settings.exportSuccess'));
      pushNotification({
        type: 'export',
        title: '📥 Data Exported (JSON)',
        message: `Exported ${devices.length} devices and ${predictions.length} predictions`,
      });
    } catch (err: any) {
      toast.error(`${t('settings.exportFailed')}: ${err.message}`);
    } finally {
      setExporting(null);
    }
  };

  // ── Export CSV ────────────────────────────────────────────────────────────
  const handleExportCSV = async () => {
    if (!user) return;
    setExporting('csv');
    try {
      const { devices } = await collectData();
      if (!devices.length) {
        toast.error('No devices to export');
        return;
      }
      const csv = devicesToCSV(devices as Record<string, unknown>[]);
      triggerDownload(
        csv,
        `PredictX_Devices_${user.uid.slice(0, 6)}_${Date.now()}.csv`,
        'text/csv'
      );
      toast.success(t('settings.exportSuccess'));
      pushNotification({
        type: 'export',
        title: '📥 Data Exported (CSV)',
        message: `Devices list exported as CSV file`,
      });
    } catch (err: any) {
      toast.error(`${t('settings.exportFailed')}: ${err.message}`);
    } finally {
      setExporting(null);
    }
  };

  // ── Delete account ────────────────────────────────────────────────────────
  const handleDeleteAccount = async () => {
    if (!user) return;
    const confirmText = prompt(
      'Warning: This will permanently delete your account, including all registered devices, predictions, and profile data. To confirm, type "DELETE":'
    );
    if (confirmText !== 'DELETE') {
      toast.error('Deletion cancelled. Confirmation string mismatch.');
      return;
    }
    setDeleting(true);
    try {
      const batch = writeBatch(db);
      const devSnap = await getDocs(
        query(collection(db, 'devices'), where('ownerUid', '==', user.uid))
      );
      devSnap.docs.forEach(s => batch.delete(doc(db, 'devices', s.id)));
      const predSnap = await getDocs(
        query(collection(db, 'predictions'), where('ownerUid', '==', user.uid))
      );
      predSnap.docs.forEach(s => batch.delete(doc(db, 'predictions', s.id)));
      batch.delete(doc(db, 'users', user.uid));
      await batch.commit();
      // Clear localStorage too
      localStorage.removeItem(`devices_${user.uid}`);
      localStorage.removeItem(`predictions_${user.uid}`);
      const fbUser = auth.currentUser;
      if (fbUser) await deleteUser(fbUser);
      toast.success('Your PredictX account was completely deleted.');
      window.location.reload();
    } catch (err: any) {
      toast.error('Account deletion failed: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div>
        <h1 className="text-white text-2xl font-bold">{t('settings.title')}</h1>
        <p className="text-white/40 text-sm mt-1">{t('settings.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar nav */}
        <div className="md:col-span-1 space-y-3">
          <GlassCard className="p-4 space-y-1">
            <button className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium bg-primary/10 text-primary border border-primary/20 flex items-center gap-2">
              <SettingsIcon size={16} /> {t('nav.settings')}
            </button>
          </GlassCard>
        </div>

        {/* Main panels */}
        <div className="md:col-span-2 space-y-6">

          {/* Notifications */}
          <GlassCard>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Bell size={18} className="text-primary" /> {t('settings.notifications')}
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white text-sm font-medium">{t('settings.criticalAlerts')}</p>
                  <p className="text-white/40 text-xs mt-0.5">{t('settings.criticalAlertsDesc')}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={criticalPush}
                    onChange={e => setCriticalPush(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-white/10 peer-focus:ring-2 peer-focus:ring-primary/40 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white text-sm font-medium">{t('settings.emailDigests')}</p>
                  <p className="text-white/40 text-xs mt-0.5">{t('settings.emailDigestsDesc')}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={e => setEmailAlerts(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-white/10 peer-focus:ring-2 peer-focus:ring-primary/40 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
                </label>
              </div>
            </div>
          </GlassCard>

          {/* Language */}
          <GlassCard>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Globe size={18} className="text-accent" /> {t('settings.language')}
            </h3>
            <label className="text-xs font-medium text-white/50 uppercase tracking-wide mb-2 block">
              {t('settings.selectLanguage')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LANGUAGE_OPTIONS.map(opt => (
                <button
                  key={opt.code}
                  onClick={() => handleSaveLanguage(opt.code)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all
                    ${lang === opt.code
                      ? 'bg-accent/15 border-accent/50 text-accent'
                      : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20'}`}
                >
                  <span className="text-base leading-none">{opt.flag}</span>
                  <span className="truncate">{opt.label}</span>
                  {lang === opt.code && <CheckCircle2 size={13} className="ml-auto shrink-0" />}
                </button>
              ))}
            </div>
            {langSaved && (
              <p className="mt-3 text-xs text-accent flex items-center gap-1">
                <CheckCircle2 size={13} /> {t('settings.languageSaved')}
              </p>
            )}
          </GlassCard>

          {/* Export */}
          <GlassCard>
            <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
              <Database size={18} className="text-success" /> {t('settings.export')}
            </h3>
            <p className="text-white/50 text-sm mb-5">{t('settings.exportDesc')}</p>

            <div className="flex flex-wrap gap-3">
              {/* JSON Export */}
              <button
                onClick={handleExportJSON}
                disabled={!!exporting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-success/15 border border-success/30
                           hover:bg-success/25 text-success text-sm font-semibold transition-all disabled:opacity-60"
              >
                {exporting === 'json' ? (
                  <>
                    <span className="w-4 h-4 border-2 border-success/40 border-t-success rounded-full animate-spin" />
                    {t('settings.exporting')}
                  </>
                ) : (
                  <>
                    <Download size={15} />
                    {t('settings.exportJSON')}
                  </>
                )}
              </button>

              {/* CSV Export */}
              <button
                onClick={handleExportCSV}
                disabled={!!exporting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/15 border border-primary/30
                           hover:bg-primary/25 text-primary text-sm font-semibold transition-all disabled:opacity-60"
              >
                {exporting === 'csv' ? (
                  <>
                    <span className="w-4 h-4 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
                    {t('settings.exporting')}
                  </>
                ) : (
                  <>
                    <FileText size={15} />
                    {t('settings.exportCSV')}
                  </>
                )}
              </button>
            </div>
          </GlassCard>

          {/* Danger Zone */}
          <GlassCard className="border-danger/30">
            <h3 className="text-danger font-semibold mb-4 flex items-center gap-2">
              <ShieldAlert size={18} /> {t('settings.dangerZone')}
            </h3>
            <p className="text-white/50 text-sm mb-4">{t('settings.dangerDesc')}</p>
            <button
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-danger/10 border border-danger/30
                         hover:bg-danger/20 text-danger text-sm font-semibold transition-all disabled:opacity-60"
            >
              {deleting ? (
                <>
                  <span className="w-4 h-4 border-2 border-danger/40 border-t-danger rounded-full animate-spin" />
                  {t('settings.deleting')}
                </>
              ) : (
                <>
                  <Trash2 size={15} />
                  {t('settings.deleteAccount')}
                </>
              )}
            </button>
          </GlassCard>

        </div>
      </div>
    </div>
  );
}
