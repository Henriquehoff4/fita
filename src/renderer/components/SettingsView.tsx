import { useEffect, useState } from 'react';
import { versionAgeDays } from '../../shared/display';
import type { CookieBrowser, FitaError, InstallProgress, Settings, ToolsStatus } from '../../shared/types';
import { ChipGroup, ErrorNote } from './Choice';
import { IconFolder } from './Icons';
import { t } from '../../shared/i18n';

const COOKIE_OPTIONS: { value: CookieBrowser; label: string }[] = [
  { value: 'none', label: t('Do not use') },
  { value: 'firefox', label: 'Firefox' },
  { value: 'chrome', label: 'Chrome' },
  { value: 'edge', label: 'Edge' },
  { value: 'brave', label: 'Brave' },
  { value: 'opera', label: 'Opera' },
  { value: 'vivaldi', label: 'Vivaldi' },
];

const PHASE_LABEL: Record<InstallProgress['phase'], string> = {
  checking: t('Looking for the latest version'),
  downloading: t('Downloading'),
  verifying: t('Checking the file'),
  installing: t('Installing'),
};

function ageText(version: string | null): string {
  const days = versionAgeDays(version);
  if (days === null) return '';
  if (days === 0) return t('released today');
  return days === 1 ? t('released 1 day ago') : t('released {0} days ago', days);
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="setting">
      <div className="setting-label">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="setting-panel card">{children}</div>
    </section>
  );
}

function ToolRow({
  name,
  purpose,
  version,
  found,
  note,
  action,
  onAction,
  busy,
}: {
  name: string;
  purpose: string;
  version: string | null;
  found: boolean;
  note?: string;
  action?: string;
  onAction?: () => void;
  busy?: boolean;
}) {
  return (
    <div className="tool-row">
      <div>
        <p className="tool-name">{name}</p>
        <p className="tool-purpose">{purpose}</p>
        <p className="tool-version num">
          {found ? version ?? t('Installed') : t('Not installed')}
          {note ? ` · ${note}` : ''}
        </p>
      </div>
      {action && (
        <button className="secondary" onClick={onAction} disabled={busy}>
          {action}
        </button>
      )}
    </div>
  );
}

export function SettingsView({
  settings,
  tools,
  onSettings,
  onTools,
  onChooseFolder,
}: {
  settings: Settings | null;
  tools: ToolsStatus | null;
  onSettings: (settings: Settings) => void;
  onTools: () => Promise<void>;
  onChooseFolder: () => void;
}) {
  const [progress, setProgress] = useState<InstallProgress | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<FitaError | null>(null);

  useEffect(() => window.fita.onInstallProgress(setProgress), []);

  const update = async (patch: Partial<Settings>) => onSettings(await window.fita.updateSettings(patch));

  const runInstall = async (action: () => ReturnType<typeof window.fita.updateYtdlp>, name: string) => {
    setBusy(true);
    setMessage(null);
    setError(null);
    const result = await action();
    setBusy(false);
    setProgress(null);
    if (result.ok) {
      setMessage(result.updated ? t('{0} {1} installed.', name, result.version) : t('{0} is already on the latest version ({1}).', name, result.version));
    } else {
      setError(result.error);
    }
    await onTools();
  };

  const ytdlpAge = versionAgeDays(tools?.ytdlp.version ?? null);

  return (
    <main className="page">
      <div className="page-head">
        <h1>{t('Settings')}</h1>
      </div>

      <Section title={t('Destination folder')} description={t('Where the files are saved.')}>
        <div className="folder-setting">
          <p className="folder-value" title={settings?.folder}>
            <IconFolder /> <span>{settings?.folder ?? '—'}</span>
          </p>
          <div className="folder-buttons">
            <button className="text-button" onClick={() => void window.fita.openFolder()}>
              {t('Open')}
            </button>
            <button className="secondary" onClick={onChooseFolder}>
              {t('Change folder')}
            </button>
          </div>
        </div>
      </Section>

      <Section title={t('Downloads at the same time')} description={t('The others wait in the queue.')}>
        <ChipGroup
          label={t('Amount')}
          name="concurrency"
          options={[1, 2, 3, 4].map((count) => ({ value: String(count), label: String(count) }))}
          value={String(settings?.concurrency ?? 2)}
          onChange={(value) => void update({ concurrency: Number(value) })}
        />
      </Section>

      <Section
        title={t('Use the browser\'s login')}
        description={t('Opens up videos that are private, age-restricted or need an account. The app reads the browser\'s cookies only on this PC and sends them only to the video\'s site. They are not saved in the app.')}
      >
        <ChipGroup
          label={t('Browser')}
          name="cookies"
          options={COOKIE_OPTIONS}
          value={settings?.cookies ?? 'none'}
          onChange={(value) => void update({ cookies: value as CookieBrowser })}
        />
        {settings && ['chrome', 'edge', 'brave', 'opera', 'vivaldi'].includes(settings.cookies) && (
          <p className="setting-note">{t('Chromium-based browsers usually block this on Windows. If it fails, close the browser or use Firefox.')}</p>
        )}
      </Section>

      <Section title={t('Tools')} description={t('What does the heavy lifting. If a site stops working, update yt-dlp first.')}>
        <ToolRow
          name="yt-dlp"
          purpose={t('Reads the links and downloads the videos.')}
          version={tools?.ytdlp.version ?? null}
          found={!!tools?.ytdlp.found}
          note={ageText(tools?.ytdlp.version ?? null)}
          action={tools?.ytdlp.found ? t('Update') : t('Install')}
          busy={busy}
          onAction={() => void runInstall(() => window.fita.updateYtdlp(), 'yt-dlp')}
        />
        {ytdlpAge !== null && ytdlpAge > 45 && <p className="setting-note">{t('This version is more than 45 days old. It is worth updating: sites change often.')}</p>}
        <ToolRow
          name="ffmpeg"
          purpose={t('Joins video and audio and converts to MP3.')}
          version={tools?.ffmpeg.version ?? null}
          found={!!tools?.ffmpeg.found}
          action={!tools?.ffmpeg.found && tools?.canInstallFfmpeg ? t('Install') : undefined}
          busy={busy}
          onAction={() => void runInstall(() => window.fita.installFfmpeg(), 'ffmpeg')}
        />
        <ToolRow
          name="Deno"
          purpose={t('YouTube needs it to offer every quality.')}
          version={tools?.deno.version ?? null}
          found={!!tools?.deno.found}
          note={tools?.deno.found ? undefined : t('install it with: winget install DenoLand.Deno')}
        />
        <div className="tool-feedback" aria-live="polite">
          {progress && (
            <p>
              {PHASE_LABEL[progress.phase]}
              {progress.fraction !== null ? ` · ${Math.round(progress.fraction * 100)}%` : ''}
            </p>
          )}
          {message && <p>{message}</p>}
        </div>
        {error && <ErrorNote title={error.title} hint={error.hint} detail={error.detail} />}
      </Section>

      <p className="legal">{t('Only download what you have the right to use. Some sites forbid downloading in their terms of use.')}</p>
    </main>
  );
}
