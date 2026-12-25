import { useEffect, useRef, useState } from 'react';
import { formatBytes, formatEta, formatSpeed } from '../../shared/display';
import type { QueueItem } from '../../shared/types';
import { ErrorNote } from './Choice';
import { FitaStrip } from './FitaStrip';
import { IconClose, IconFolder, IconPlay, IconRetry } from './Icons';
import { t } from '../../shared/i18n';

function transferLine(item: QueueItem): string {
  return [
    item.total ? t('{0} of {1}', formatBytes(item.downloaded), formatBytes(item.total)) : '',
    formatSpeed(item.speed),
    item.eta !== null ? t('{0} left', formatEta(item.eta)) : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

function Row({ item, onOpenSettings }: { item: QueueItem; onOpenSettings: () => void }) {
  const active = item.status === 'queued' || item.status === 'downloading' || item.status === 'finalizing';
  const percent = Math.round(item.fraction * 100);
  const showPercent = item.status === 'downloading' || item.status === 'finalizing';
  return (
    <li className={`queue-row is-${item.status}`}>
      <div className="queue-head">
        <p className="queue-title" title={item.title}>
          {item.title}
        </p>
        <div className="queue-actions">
          {item.status === 'done' && item.filePath && (
            <>
              <button className="icon-button" onClick={() => void window.fita.openQueueFile(item.id)} aria-label={t('Open {0}', item.title)} title={t('Open')}>
                <IconPlay />
              </button>
              <button className="icon-button" onClick={() => void window.fita.showQueueFile(item.id)} aria-label={t('Show {0} in folder', item.title)} title={t('Show in folder')}>
                <IconFolder />
              </button>
            </>
          )}
          {(item.status === 'error' || item.status === 'canceled') && (
            <button className="icon-button" onClick={() => void window.fita.retry(item.id)} aria-label={t('Try again: {0}', item.title)} title={t('Try again')}>
              <IconRetry />
            </button>
          )}
          {active ? (
            <button className="icon-button" onClick={() => void window.fita.cancel(item.id)} aria-label={t('Cancel {0}', item.title)} title={t('Cancel')}>
              <IconClose />
            </button>
          ) : (
            <button className="icon-button" onClick={() => void window.fita.dismiss(item.id)} aria-label={t('Remove {0} from the queue', item.title)} title={t('Remove from the queue')}>
              <IconClose />
            </button>
          )}
        </div>
      </div>
      <p className="queue-summary">{item.plan.summary}</p>
      {item.status !== 'error' && <FitaStrip item={item} />}
      {item.status === 'error' && item.error ? (
        <ErrorNote title={item.error.title} hint={item.error.hint} detail={item.error.detail}>
          {['private', 'members', 'age', 'bot', 'login', 'cookies', 'ip-block', 'ffmpeg', 'no-ytdlp', 'extractor', 'unknown', 'disk', 'permission'].includes(item.error.code) && (
            <button className="text-button" onClick={onOpenSettings}>
              {t('Open Settings')}
            </button>
          )}
        </ErrorNote>
      ) : (
        <div className="queue-status">
          <span>{item.stage}</span>
          <span className="num">{showPercent ? `${percent}%` : item.status === 'done' ? formatBytes(item.total) : ''}</span>
        </div>
      )}
      {item.status === 'downloading' && transferLine(item) && <p className="queue-amount num">{transferLine(item)}</p>}
    </li>
  );
}

export function QueueRail({ onOpenSettings }: { onOpenSettings: () => void }) {
  const [items, setItems] = useState<QueueItem[]>([]);

  useEffect(() => {
    void window.fita.getQueue().then((list) => setItems([...list]));
    return window.fita.onQueue((list) => setItems([...list]));
  }, []);

  const [announcement, setAnnouncement] = useState('');
  const lastStatus = useRef(new Map<string, QueueItem['status']>());

  useEffect(() => {
    for (const item of items) {
      const previous = lastStatus.current.get(item.id);
      if (previous && previous !== item.status) {
        if (item.status === 'done') setAnnouncement(t('Finished: {0}', item.title));
        if (item.status === 'error') setAnnouncement(t('Failed: {0}. {1}', item.title, item.error?.title ?? ''));
        if (item.status === 'canceled') setAnnouncement(t('Cancelled: {0}', item.title));
      }
      if (!previous && item.status === 'queued') setAnnouncement(t('Queued: {0}', item.title));
      lastStatus.current.set(item.id, item.status);
    }
  }, [items]);

  const finished = items.filter((item) => ['done', 'error', 'canceled'].includes(item.status)).length;
  const active = items.length - finished;

  return (
    <aside className="rail" aria-label={t('Download queue')}>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <div className="rail-head">
        <h2>
          {t('Queue')} {active > 0 && <span className="count num">{active}</span>}
        </h2>
        {finished > 0 && (
          <button className="text-button" onClick={() => void window.fita.clearFinished()}>
            {t('Clear finished')}
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="rail-empty">{t('No downloads right now. What you download shows up here, with its progress.')}</p>
      ) : (
        <ul className="queue-list">
          {items.map((item) => (
            <Row key={item.id} item={item} onOpenSettings={onOpenSettings} />
          ))}
        </ul>
      )}
    </aside>
  );
}
