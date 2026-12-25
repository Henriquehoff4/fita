import { useEffect, useMemo, useState } from 'react';
import { formatBytes } from '../../shared/display';
import type { HistoryEntry } from '../../shared/types';
import { IconDownload, IconFolder, IconPlay, IconSearch, IconTrash } from './Icons';
import { locale, t } from '../../shared/i18n';

const DATE = new Intl.DateTimeFormat(locale(), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

function Thumb({ entry }: { entry: HistoryEntry }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="history-thumb">
      {entry.thumbnail && !failed ? <img src={entry.thumbnail} alt="" referrerPolicy="no-referrer" loading="lazy" onError={() => setFailed(true)} /> : null}
    </span>
  );
}

export function HistoryView({ onDownloadAgain }: { onDownloadAgain: (url: string) => void }) {
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [query, setQuery] = useState('');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    void window.fita.getHistory().then(setEntries);
  }, []);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 4000);
    return () => clearTimeout(timer);
  }, [confirming]);

  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase(locale());
    if (!entries) return [];
    return term ? entries.filter((entry) => `${entry.title} ${entry.platform}`.toLocaleLowerCase(locale()).includes(term)) : entries;
  }, [entries, query]);

  const clearAll = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    setEntries(await window.fita.clearHistory());
  };

  return (
    <main className="page">
      <div className="page-head">
        <h1>{t('History')}</h1>
        {entries && entries.length > 0 && (
          <button className="text-button" onClick={() => void clearAll()}>
            {confirming ? t('Confirm: clear the list') : t('Clear history')}
          </button>
        )}
      </div>
      <p className="page-sub">{t('Clearing the history only deletes this list. The files stay in the folder.')}</p>

      {entries && entries.length > 0 && (
        <div className="history-toolbar">
          <label className="search">
            <IconSearch />
            <span className="sr-only">{t('Search the history')}</span>
            <input type="search" placeholder={t('Search by title or site')} value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <p className="history-count num">
            {visible.length === 1 ? t('1 file') : t('{0} files', visible.length)}
          </p>
        </div>
      )}

      {entries && entries.length === 0 && (
        <div className="card empty-card">
          <p>{t('Nothing downloaded yet. Every finished download is kept here.')}</p>
        </div>
      )}
      {entries && entries.length > 0 && visible.length === 0 && <p className="empty-inline">{t('No file with “{0}”.', query)}</p>}

      <ul className="history-list">
        {visible.map((entry) => (
          <li className="history-row" key={entry.id}>
            <Thumb entry={entry} />
            <div className="history-text">
              <p className="history-title" title={entry.title}>
                {entry.title}
              </p>
              <p className="history-meta">
                {entry.platform} · {entry.summary}
                {entry.exists === false && <span className="history-missing"> {t('· File not found')}</span>}
              </p>
            </div>
            <div className="history-figures num">
              <span>{formatBytes(entry.size)}</span>
              <span className="history-date">{DATE.format(new Date(entry.finishedAt))}</span>
            </div>
            <div className="history-actions">
              <button className="icon-button" disabled={entry.exists === false} onClick={() => void window.fita.openHistoryFile(entry.id)} aria-label={t('Open {0}', entry.title)} title={t('Open')}>
                <IconPlay />
              </button>
              <button className="icon-button" disabled={entry.exists === false} onClick={() => void window.fita.showHistoryFile(entry.id)} aria-label={t('Show {0} in folder', entry.title)} title={t('Show in folder')}>
                <IconFolder />
              </button>
              <button className="icon-button" onClick={() => onDownloadAgain(entry.url)} aria-label={t('Download again: {0}', entry.title)} title={t('Download again')}>
                <IconDownload />
              </button>
              <button className="icon-button" onClick={() => void window.fita.removeHistory(entry.id).then(setEntries)} aria-label={t('Remove {0} from the history', entry.title)} title={t('Remove from the history')}>
                <IconTrash />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
