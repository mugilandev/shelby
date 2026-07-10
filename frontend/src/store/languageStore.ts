import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Translation Map ────────────────────────────────────────────────────────

export type LangCode = 'en' | 'es' | 'fr' | 'de' | 'ta' | 'ja';

export const LANGUAGE_OPTIONS: { code: LangCode; label: string; flag: string }[] = [
  { code: 'en', label: 'English (US)',        flag: '🇺🇸' },
  { code: 'es', label: 'Spanish (Español)',   flag: '🇪🇸' },
  { code: 'fr', label: 'French (Français)',   flag: '🇫🇷' },
  { code: 'de', label: 'German (Deutsch)',    flag: '🇩🇪' },
  { code: 'ta', label: 'Tamil (தமிழ்)',        flag: '🇮🇳' },
  { code: 'ja', label: 'Japanese (日本語)',    flag: '🇯🇵' },
];

export type TranslationKey =
  // Navigation
  | 'nav.dashboard' | 'nav.devices' | 'nav.predictions' | 'nav.analytics'
  | 'nav.reports'   | 'nav.settings' | 'nav.profile' | 'nav.admin'
  // Settings page
  | 'settings.title' | 'settings.subtitle'
  | 'settings.notifications' | 'settings.criticalAlerts' | 'settings.criticalAlertsDesc'
  | 'settings.emailDigests'  | 'settings.emailDigestsDesc'
  | 'settings.language'      | 'settings.selectLanguage'  | 'settings.languageSaved'
  | 'settings.export'        | 'settings.exportDesc'
  | 'settings.exportJSON'    | 'settings.exportCSV'       | 'settings.exporting'
  | 'settings.exportSuccess' | 'settings.exportFailed'
  | 'settings.dangerZone'    | 'settings.dangerDesc'
  | 'settings.deleteAccount' | 'settings.deleting'
  // Common
  | 'common.save' | 'common.cancel' | 'common.loading' | 'common.error';

type Translations = Record<TranslationKey, string>;

const translations: Record<LangCode, Translations> = {
  en: {
    'nav.dashboard':    'Dashboard',
    'nav.devices':      'Devices',
    'nav.predictions':  'Predictions',
    'nav.analytics':    'Analytics',
    'nav.reports':      'Reports',
    'nav.settings':     'Settings',
    'nav.profile':      'Profile',
    'nav.admin':        'Admin Panel',
    'settings.title':              'Account Settings',
    'settings.subtitle':           'Configure notifications, download backups, or close your account',
    'settings.notifications':      'Notifications',
    'settings.criticalAlerts':     'Critical Failure Alerts',
    'settings.criticalAlertsDesc': 'Receive immediate notifications on critical risk updates',
    'settings.emailDigests':       'Email Maintenance Digests',
    'settings.emailDigestsDesc':   'Weekly summaries of remaining useful life assessments',
    'settings.language':           'System Language',
    'settings.selectLanguage':     'Select Language',
    'settings.languageSaved':      'Language preference saved',
    'settings.export':             'Export Systems Data',
    'settings.exportDesc':         'Download your complete device inventory, prediction diagnostics and AI results.',
    'settings.exportJSON':         'Export as JSON',
    'settings.exportCSV':          'Export Devices as CSV',
    'settings.exporting':          'Generating export…',
    'settings.exportSuccess':      'Backup downloaded successfully',
    'settings.exportFailed':       'Export failed',
    'settings.dangerZone':         'Danger Zone',
    'settings.dangerDesc':         'Closing your account will permanently erase all registered devices, prediction logs, telemetry and profile configurations. This cannot be undone.',
    'settings.deleteAccount':      'Permanently Delete Account',
    'settings.deleting':           'Erasing data…',
    'common.save':    'Save',
    'common.cancel':  'Cancel',
    'common.loading': 'Loading…',
    'common.error':   'Error',
  },

  es: {
    'nav.dashboard':    'Panel de Control',
    'nav.devices':      'Dispositivos',
    'nav.predictions':  'Predicciones',
    'nav.analytics':    'Analítica',
    'nav.reports':      'Informes',
    'nav.settings':     'Configuración',
    'nav.profile':      'Perfil',
    'nav.admin':        'Panel de Admin',
    'settings.title':              'Configuración de Cuenta',
    'settings.subtitle':           'Configura notificaciones, descarga copias de seguridad o cierra tu cuenta',
    'settings.notifications':      'Notificaciones',
    'settings.criticalAlerts':     'Alertas de Falla Crítica',
    'settings.criticalAlertsDesc': 'Recibe notificaciones inmediatas sobre actualizaciones de riesgo crítico',
    'settings.emailDigests':       'Resúmenes por Correo',
    'settings.emailDigestsDesc':   'Resúmenes semanales de evaluaciones de vida útil restante',
    'settings.language':           'Idioma del Sistema',
    'settings.selectLanguage':     'Seleccionar Idioma',
    'settings.languageSaved':      'Preferencia de idioma guardada',
    'settings.export':             'Exportar Datos del Sistema',
    'settings.exportDesc':         'Descarga tu inventario completo de dispositivos, diagnósticos de predicciones y resultados de IA.',
    'settings.exportJSON':         'Exportar como JSON',
    'settings.exportCSV':          'Exportar Dispositivos como CSV',
    'settings.exporting':          'Generando exportación…',
    'settings.exportSuccess':      'Copia de seguridad descargada exitosamente',
    'settings.exportFailed':       'Exportación fallida',
    'settings.dangerZone':         'Zona de Peligro',
    'settings.dangerDesc':         'Cerrar tu cuenta eliminará permanentemente todos los dispositivos, registros de predicciones, telemetría y configuraciones de perfil. Esto no se puede deshacer.',
    'settings.deleteAccount':      'Eliminar Cuenta Permanentemente',
    'settings.deleting':           'Borrando datos…',
    'common.save':    'Guardar',
    'common.cancel':  'Cancelar',
    'common.loading': 'Cargando…',
    'common.error':   'Error',
  },

  fr: {
    'nav.dashboard':    'Tableau de Bord',
    'nav.devices':      'Appareils',
    'nav.predictions':  'Prédictions',
    'nav.analytics':    'Analytique',
    'nav.reports':      'Rapports',
    'nav.settings':     'Paramètres',
    'nav.profile':      'Profil',
    'nav.admin':        'Panneau Admin',
    'settings.title':              'Paramètres du Compte',
    'settings.subtitle':           'Configurez les notifications, téléchargez des sauvegardes ou fermez votre compte',
    'settings.notifications':      'Notifications',
    'settings.criticalAlerts':     'Alertes de Défaillance Critique',
    'settings.criticalAlertsDesc': 'Recevez des notifications immédiates sur les mises à jour de risque critique',
    'settings.emailDigests':       'Résumés par Email',
    'settings.emailDigestsDesc':   'Résumés hebdomadaires des évaluations de durée de vie restante',
    'settings.language':           'Langue du Système',
    'settings.selectLanguage':     'Sélectionner la Langue',
    'settings.languageSaved':      'Préférence de langue enregistrée',
    'settings.export':             'Exporter les Données du Système',
    'settings.exportDesc':         'Téléchargez votre inventaire complet d\'appareils, diagnostics de prédictions et résultats IA.',
    'settings.exportJSON':         'Exporter en JSON',
    'settings.exportCSV':          'Exporter les Appareils en CSV',
    'settings.exporting':          'Génération de l\'export…',
    'settings.exportSuccess':      'Sauvegarde téléchargée avec succès',
    'settings.exportFailed':       'Échec de l\'export',
    'settings.dangerZone':         'Zone Dangereuse',
    'settings.dangerDesc':         'La fermeture de votre compte effacera définitivement tous les appareils enregistrés, journaux de prédictions, télémétrie et configurations de profil. Cela ne peut pas être annulé.',
    'settings.deleteAccount':      'Supprimer le Compte Définitivement',
    'settings.deleting':           'Suppression des données…',
    'common.save':    'Enregistrer',
    'common.cancel':  'Annuler',
    'common.loading': 'Chargement…',
    'common.error':   'Erreur',
  },

  de: {
    'nav.dashboard':    'Dashboard',
    'nav.devices':      'Geräte',
    'nav.predictions':  'Vorhersagen',
    'nav.analytics':    'Analytik',
    'nav.reports':      'Berichte',
    'nav.settings':     'Einstellungen',
    'nav.profile':      'Profil',
    'nav.admin':        'Admin-Panel',
    'settings.title':              'Kontoeinstellungen',
    'settings.subtitle':           'Benachrichtigungen konfigurieren, Backups herunterladen oder Konto schließen',
    'settings.notifications':      'Benachrichtigungen',
    'settings.criticalAlerts':     'Kritische Ausfallwarnungen',
    'settings.criticalAlertsDesc': 'Sofortige Benachrichtigungen bei kritischen Risikoaktualisierungen erhalten',
    'settings.emailDigests':       'E-Mail-Zusammenfassungen',
    'settings.emailDigestsDesc':   'Wöchentliche Zusammenfassungen der Nutzungslebensdauer-Bewertungen',
    'settings.language':           'Systemsprache',
    'settings.selectLanguage':     'Sprache Auswählen',
    'settings.languageSaved':      'Spracheinstellung gespeichert',
    'settings.export':             'Systemdaten Exportieren',
    'settings.exportDesc':         'Laden Sie Ihr vollständiges Geräteinventar, Vorhersage-Diagnosen und KI-Ergebnisse herunter.',
    'settings.exportJSON':         'Als JSON exportieren',
    'settings.exportCSV':          'Geräte als CSV exportieren',
    'settings.exporting':          'Export wird generiert…',
    'settings.exportSuccess':      'Backup erfolgreich heruntergeladen',
    'settings.exportFailed':       'Export fehlgeschlagen',
    'settings.dangerZone':         'Gefahrenzone',
    'settings.dangerDesc':         'Das Schließen Ihres Kontos wird alle registrierten Geräte, Vorhersageprotokolle, Telemetrie und Profilkonfigurationen dauerhaft löschen. Dies kann nicht rückgängig gemacht werden.',
    'settings.deleteAccount':      'Konto dauerhaft löschen',
    'settings.deleting':           'Daten werden gelöscht…',
    'common.save':    'Speichern',
    'common.cancel':  'Abbrechen',
    'common.loading': 'Laden…',
    'common.error':   'Fehler',
  },

  ta: {
    'nav.dashboard':    'டாஷ்போர்டு',
    'nav.devices':      'சாதனங்கள்',
    'nav.predictions':  'கணிப்புகள்',
    'nav.analytics':    'பகுப்பாய்வு',
    'nav.reports':      'அறிக்கைகள்',
    'nav.settings':     'அமைப்புகள்',
    'nav.profile':      'சுயவிவரம்',
    'nav.admin':        'நிர்வாக குழு',
    'settings.title':              'கணக்கு அமைப்புகள்',
    'settings.subtitle':           'அறிவிப்புகளை கட்டமை, காப்புப்பிரதிகளை பதிவிறக்கு அல்லது கணக்கை மூடு',
    'settings.notifications':      'அறிவிப்புகள்',
    'settings.criticalAlerts':     'முக்கிய செயலிழப்பு எச்சரிக்கைகள்',
    'settings.criticalAlertsDesc': 'முக்கிய ஆபத்து புதுப்பிப்புகளில் உடனடி அறிவிப்புகள் பெறுங்கள்',
    'settings.emailDigests':       'மின்னஞ்சல் சுருக்கங்கள்',
    'settings.emailDigestsDesc':   'எஞ்சிய பயனுள்ள ஆயுள் மதிப்பீடுகளின் வாராந்திர சுருக்கங்கள்',
    'settings.language':           'கணினி மொழி',
    'settings.selectLanguage':     'மொழி தேர்ந்தெடு',
    'settings.languageSaved':      'மொழி விருப்பம் சேமிக்கப்பட்டது',
    'settings.export':             'கணினி தரவை ஏற்றுமதி செய்',
    'settings.exportDesc':         'உங்கள் முழுமையான சாதன பட்டியல், கணிப்பு நோயறிதல்கள் மற்றும் AI முடிவுகளை பதிவிறக்கவும்.',
    'settings.exportJSON':         'JSON ஆக ஏற்றுமதி செய்',
    'settings.exportCSV':          'சாதனங்களை CSV ஆக ஏற்றுமதி செய்',
    'settings.exporting':          'ஏற்றுமதி உருவாக்கப்படுகிறது…',
    'settings.exportSuccess':      'காப்புப்பிரதி வெற்றிகரமாக பதிவிறக்கப்பட்டது',
    'settings.exportFailed':       'ஏற்றுமதி தோல்வியடைந்தது',
    'settings.dangerZone':         'ஆபத்து மண்டலம்',
    'settings.dangerDesc':         'உங்கள் கணக்கை மூடுவது அனைத்து பதிவுசெய்யப்பட்ட சாதனங்கள், கணிப்பு பதிவுகள், தொலைமானவியல் மற்றும் சுயவிவர கட்டமைப்புகளை நிரந்தரமாக அழிக்கும். இதை செயல்தவிர்க்க முடியாது.',
    'settings.deleteAccount':      'கணக்கை நிரந்தரமாக நீக்கு',
    'settings.deleting':           'தரவு அழிக்கப்படுகிறது…',
    'common.save':    'சேமி',
    'common.cancel':  'ரத்துசெய்',
    'common.loading': 'ஏற்றுகிறது…',
    'common.error':   'பிழை',
  },

  ja: {
    'nav.dashboard':    'ダッシュボード',
    'nav.devices':      'デバイス',
    'nav.predictions':  '予測',
    'nav.analytics':    '分析',
    'nav.reports':      'レポート',
    'nav.settings':     '設定',
    'nav.profile':      'プロフィール',
    'nav.admin':        '管理パネル',
    'settings.title':              'アカウント設定',
    'settings.subtitle':           '通知の設定、バックアップのダウンロード、またはアカウントの閉鎖',
    'settings.notifications':      '通知',
    'settings.criticalAlerts':     '重大な障害アラート',
    'settings.criticalAlertsDesc': '重大なリスク更新に関する即時通知を受け取る',
    'settings.emailDigests':       'メールダイジェスト',
    'settings.emailDigestsDesc':   '残余耐用年数評価の週次サマリー',
    'settings.language':           'システム言語',
    'settings.selectLanguage':     '言語を選択',
    'settings.languageSaved':      '言語設定が保存されました',
    'settings.export':             'システムデータをエクスポート',
    'settings.exportDesc':         'デバイスインベントリ全体、予測診断、AI結果をダウンロードします。',
    'settings.exportJSON':         'JSONとしてエクスポート',
    'settings.exportCSV':          'デバイスをCSVとしてエクスポート',
    'settings.exporting':          'エクスポートを生成中…',
    'settings.exportSuccess':      'バックアップが正常にダウンロードされました',
    'settings.exportFailed':       'エクスポートに失敗しました',
    'settings.dangerZone':         '危険ゾーン',
    'settings.dangerDesc':         'アカウントを閉鎖すると、登録済みデバイス、予測ログ、テレメトリ、プロフィール設定がすべて完全に消去されます。この操作は取り消せません。',
    'settings.deleteAccount':      'アカウントを完全に削除',
    'settings.deleting':           'データを消去中…',
    'common.save':    '保存',
    'common.cancel':  'キャンセル',
    'common.loading': '読み込み中…',
    'common.error':   'エラー',
  },
};

// ─── Store ──────────────────────────────────────────────────────────────────

interface LanguageState {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: (key: TranslationKey) => string;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      lang: 'en',
      setLang: (lang) => set({ lang }),
      t: (key: TranslationKey) => {
        const { lang } = get();
        return translations[lang]?.[key] ?? translations['en'][key] ?? key;
      },
    }),
    {
      name: 'predictx-language',
    }
  )
);
