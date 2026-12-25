import type { FitaError } from './types';
import { t, type Message } from './i18n';

const USE_LOGIN: Message = 'If your account has access, turn on “Use the browser\'s login” in Settings and try again.';

const RULES: { pattern: RegExp; code: string; title: Message; hint: Message }[] = [
  { pattern: /Unsupported URL|not a valid URL|No video could be found/i, code: 'invalid-link', title: 'This link does not lead to a video', hint: 'Open the video in the browser and copy the address of its page.' },
  { pattern: /private video|video is private|account is private/i, code: 'private', title: 'This video is private', hint: USE_LOGIN },
  { pattern: /members[- ]only|join this channel|premium/i, code: 'members', title: 'This video is for members only', hint: USE_LOGIN },
  { pattern: /could not (copy|find).*cookie|failed to decrypt|cookie database|DPAPI/i, code: 'cookies', title: 'The browser\'s login could not be read', hint: 'Close the browser and try again. Chrome and Edge usually block this; it works better with Firefox.' },
  { pattern: /confirm your age|age[- ]restricted|inappropriate for some users/i, code: 'age', title: 'This video is age-restricted', hint: USE_LOGIN },
  { pattern: /sign in to confirm|not a bot/i, code: 'bot', title: 'The site asked you to confirm that you are not a robot', hint: 'Turn on “Use the browser\'s login” in Settings and try again.' },
  { pattern: /login required|log in|sign in|logged[- ]in|authentication|rate-limit reached|cookies/i, code: 'login', title: 'The site requires a login to show this video', hint: 'Turn on “Use the browser\'s login” in Settings and try again.' },
  { pattern: /available in your (country|location|region)|geo.?restrict|blocked it in your/i, code: 'geo', title: 'This video is blocked in your country', hint: 'The block comes from the site and cannot be changed here.' },
  { pattern: /IP address is blocked|blocked from accessing/i, code: 'ip-block', title: 'The site blocked access from your network', hint: 'Turn on “Use the browser\'s login” in Settings or try again on another network.' },
  { pattern: /HTTP Error 429|too many requests/i, code: 'rate', title: 'The site limited the number of requests', hint: 'Wait a few minutes and try again.' },
  { pattern: /Requested format is not available/i, code: 'format-gone', title: 'This option is no longer available', hint: 'Paste the link again to see the current options.' },
  { pattern: /No space left|not enough space|Errno 28|WinError 112/i, code: 'disk', title: 'The disk is out of space', hint: 'Free up some space or choose another folder in Settings.' },
  { pattern: /Permission denied|Errno 13|WinError 5\b/i, code: 'permission', title: 'The destination folder does not allow writing', hint: 'Choose another folder in Settings.' },
  { pattern: /ffmpeg.*not (found|installed)|ffprobe.*not found/i, code: 'ffmpeg', title: 'ffmpeg is not installed', hint: 'Install ffmpeg in Settings. It joins video and audio.' },
  { pattern: /getaddrinfo|Name or service not known|No address associated|Failed to resolve|Network is unreachable|WinError 1005[01]|WinError 1006[01]|Temporary failure in name|Unable to connect|connection (refused|reset)|timed out/i, code: 'network', title: 'The site did not answer', hint: 'Check your internet connection and try again.' },
  { pattern: /removed|deleted|no longer available|does not exist|HTTP Error 404|HTTP Error 410|Video unavailable|video is unavailable/i, code: 'gone', title: 'This video was removed or does not exist', hint: 'Check the link in the browser.' },
  { pattern: /Unable to extract|Unable to download (webpage|API|JSON)|Failed to parse|Cannot parse data|nsig|HTTP Error 403/i, code: 'extractor', title: 'yt-dlp could not read this video', hint: 'The site may have changed. Update yt-dlp in Settings and try again.' },
];

export function classifyError(stderr: string): FitaError {
  const detail = stderr.trim().slice(-2000);
  const errorLines = detail.split(/\r?\n/).filter((line) => line.startsWith('ERROR')).join('\n') || detail;
  const rule = RULES.find(({ pattern }) => pattern.test(errorLines));
  if (rule) return { code: rule.code, title: t(rule.title), hint: t(rule.hint), detail };
  return { code: 'unknown', title: t('This video could not be processed'), hint: t('Update yt-dlp in Settings and try again. The technical details are below.'), detail };
}

export const ERRORS = {
  invalidLink: (): FitaError => ({ code: 'invalid-link', title: t('This is not a link'), hint: t('Paste an address that starts with https://') }),
  emptyClipboard: (): FitaError => ({ code: 'empty-clipboard', title: t('There is no link on the clipboard'), hint: t('Copy the video\'s address and click Paste again.') }),
  offline: (): FitaError => ({ code: 'network', title: t('No internet connection'), hint: t('Check your connection and try again.') }),
  noTool: (): FitaError => ({ code: 'no-ytdlp', title: t('yt-dlp is not installed'), hint: t('Install it in Settings. It takes less than a minute.') }),
  noFfmpeg: (): FitaError => ({ code: 'ffmpeg', title: t('ffmpeg is not installed'), hint: t('Install ffmpeg in Settings. It joins video and audio.') }),
  live: (): FitaError => ({ code: 'live', title: t('This stream is still live'), hint: t('Try again when it ends.') }),
  noFormats: (): FitaError => ({ code: 'no-formats', title: t('This link has no video to download'), hint: t('It may be just a photo, or content protected against copying.') }),
  timeout: (): FitaError => ({ code: 'timeout', title: t('The site took too long to answer'), hint: t('Try again in a moment.') }),
};
