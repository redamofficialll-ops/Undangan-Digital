const MONTH_MAP: Record<string, number> = {
  januari: 1,
  jan: 1,
  january: 1,
  februari: 2,
  feb: 2,
  pebruari: 2,
  february: 2,
  maret: 3,
  mar: 3,
  march: 3,
  april: 4,
  apr: 4,
  mei: 5,
  may: 5,
  juni: 6,
  jun: 6,
  june: 6,
  juli: 7,
  jul: 7,
  july: 7,
  agustus: 8,
  agu: 8,
  ags: 8,
  aug: 8,
  august: 8,
  september: 9,
  sep: 9,
  sept: 9,
  oktober: 10,
  okt: 10,
  oct: 10,
  october: 10,
  november: 11,
  nov: 11,
  nopember: 11,
  desember: 12,
  des: 12,
  dec: 12,
  december: 12,
};

export type IndonesiaTzOffset = '+07:00' | '+08:00' | '+09:00';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

const SEEDED_DEFAULT_ISO = '2026-12-12T08:00:00+07:00';

export function resolveEffectiveEventIso(
  eventDateIso?: string,
  fallbackDateLabel?: string,
  fallbackTimeLabel?: string
): string {
  const iso = (eventDateIso || '').trim();
  const fromLabels = buildEventIsoFromLabels(fallbackDateLabel, fallbackTimeLabel);
  if ((!iso || iso === SEEDED_DEFAULT_ISO) && fromLabels && fromLabels !== SEEDED_DEFAULT_ISO) {
    return fromLabels;
  }
  return iso || fromLabels || SEEDED_DEFAULT_ISO;
}

export function extractTzOffset(
  eventDateIso?: string,
  fallbackTimeLabel?: string
): IndonesiaTzOffset {
  const iso = (eventDateIso || '').trim();
  if (iso.endsWith('+08:00')) return '+08:00';
  if (iso.endsWith('+09:00')) return '+09:00';
  if (iso.endsWith('+07:00')) return '+07:00';

  const label = (fallbackTimeLabel || '').toUpperCase();
  if (label.includes('WITA')) return '+08:00';
  if (label.includes('WIT')) return '+09:00';
  return '+07:00';
}

export function parseTimePart(timeLabel?: string): {
  hour: number;
  minute: number;
  tzOffset: IndonesiaTzOffset;
} {
  const raw = (timeLabel || '').trim();
  const tzOffset = extractTzOffset(undefined, raw);
  const match = raw.match(/\b([01]?\d|2[0-3])\s*[:.]\s*([0-5]\d)\b/);
  if (match) {
    return {
      hour: Number(match[1]),
      minute: Number(match[2]),
      tzOffset,
    };
  }
  const hourOnlyMatch = raw.match(/\b([01]?\d|2[0-3])\s*(?:wib|wita|wit)\b/i);
  if (hourOnlyMatch) {
    return {
      hour: Number(hourOnlyMatch[1]),
      minute: 0,
      tzOffset,
    };
  }
  return { hour: 8, minute: 0, tzOffset };
}

export function parseIndonesianDate(dateLabel?: string): {
  year: number;
  month: number;
  day: number;
} | null {
  const raw = (dateLabel || '').trim();
  if (!raw) return null;

  // ISO YYYY-MM-DD (or prefix)
  const isoMatch = raw.match(/\b(20\d{2}|19\d{2})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { year, month, day };
    }
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmyNumeric = raw.match(/\b(\d{1,2})[/-](\d{1,2})[/-](20\d{2}|19\d{2})\b/);
  if (dmyNumeric) {
    const day = Number(dmyNumeric[1]);
    const month = Number(dmyNumeric[2]);
    const year = Number(dmyNumeric[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { year, month, day };
    }
  }

  // "Sabtu, 12 Desember 2026" or "12 Des, 2026"
  const textMatch = raw
    .toLowerCase()
    .match(/\b(\d{1,2})\s+([a-z]+)[\s,]+(20\d{2}|19\d{2})\b/);
  if (textMatch) {
    const day = Number(textMatch[1]);
    const month = MONTH_MAP[textMatch[2]];
    const year = Number(textMatch[3]);
    if (month && day >= 1 && day <= 31) {
      return { year, month, day };
    }
  }

  return null;
}

export function buildEventIsoFromLabels(
  dateLabel?: string,
  timeLabel?: string
): string | null {
  const datePart = parseIndonesianDate(dateLabel);
  if (!datePart) return null;
  const { hour, minute, tzOffset } = parseTimePart(timeLabel);
  return `${datePart.year}-${pad2(datePart.month)}-${pad2(datePart.day)}T${pad2(hour)}:${pad2(minute)}:00${tzOffset}`;
}

export function parseSingleDateStringToMs(raw?: string): number | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;

  // Normalize "YYYY-MM-DD HH:mm" or "YYYY-MM-DD HH.mm" or "YYYY-MM-DD"
  const ymdTime = trimmed.match(
    /^(20\d{2}|19\d{2})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2})[:.](\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:?\d{2})?)?$/i
  );
  if (ymdTime) {
    const year = Number(ymdTime[1]);
    const month = pad2(Number(ymdTime[2]));
    const day = pad2(Number(ymdTime[3]));
    const hour = pad2(ymdTime[4] !== undefined ? Number(ymdTime[4]) : 8);
    const minute = pad2(ymdTime[5] !== undefined ? Number(ymdTime[5]) : 0);
    const second = pad2(ymdTime[6] !== undefined ? Number(ymdTime[6]) : 0);
    let tz = ymdTime[7] || '+07:00';
    if (tz !== 'Z' && tz !== 'z' && tz.length === 5) {
      tz = `${tz.slice(0, 3)}:${tz.slice(3)}`;
    }
    const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}${tz.toUpperCase()}`;
    const ms = Date.parse(iso);
    if (!Number.isNaN(ms)) return ms;
  }

  // Try Indonesian/human date+time directly if someone typed it in event_date_iso
  const fromHuman = buildEventIsoFromLabels(trimmed, trimmed);
  if (fromHuman) {
    const ms = Date.parse(fromHuman);
    if (!Number.isNaN(ms)) return ms;
  }

  const nativeMs = Date.parse(trimmed);
  return Number.isNaN(nativeMs) ? null : nativeMs;
}

export function parseEventTargetTimestamp(
  eventDateIso?: string,
  fallbackDateLabel?: string,
  fallbackTimeLabel?: string
): number | null {
  const effectiveIso = resolveEffectiveEventIso(
    eventDateIso,
    fallbackDateLabel,
    fallbackTimeLabel
  );
  const primary = parseSingleDateStringToMs(effectiveIso);
  if (primary !== null) return primary;

  const rawPrimary = parseSingleDateStringToMs(eventDateIso);
  if (rawPrimary !== null) return rawPrimary;

  const fallbackIso = buildEventIsoFromLabels(fallbackDateLabel, fallbackTimeLabel);
  if (fallbackIso) {
    const ms = Date.parse(fallbackIso);
    if (!Number.isNaN(ms)) return ms;
  }
  return null;
}

export function extractDateInputValue(
  eventDateIso?: string,
  fallbackDateLabel?: string
): string {
  const iso = resolveEffectiveEventIso(eventDateIso, fallbackDateLabel);
  const ymd = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) return `${ymd[1]}-${ymd[2]}-${ymd[3]}`;

  const parsed = parseIndonesianDate(iso) || parseIndonesianDate(fallbackDateLabel);
  if (parsed) {
    return `${parsed.year}-${pad2(parsed.month)}-${pad2(parsed.day)}`;
  }
  return '2026-12-26';
}

export function extractTimeInputValue(
  eventDateIso?: string,
  fallbackTimeLabel?: string,
  fallbackDateLabel?: string
): string {
  const iso = resolveEffectiveEventIso(eventDateIso, fallbackDateLabel, fallbackTimeLabel);
  const hm = iso.match(/[T\s](\d{2})[:.](\d{2})/);
  if (hm) return `${hm[1]}:${hm[2]}`;

  const parsed = parseTimePart(fallbackTimeLabel);
  return `${pad2(parsed.hour)}:${pad2(parsed.minute)}`;
}

export function composeIsoFromPickers(
  dateStr: string,
  timeStr: string,
  tzOffset: IndonesiaTzOffset = '+07:00'
): string {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : '2026-12-26';
  const safeTime = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '08:00';
  return `${safeDate}T${safeTime}:00${tzOffset}`;
}

export function computeCountdownParts(targetMs: number | null, nowMs = Date.now()) {
  if (targetMs === null) {
    return { days: 0, hours: 0, mins: 0, secs: 0, isPast: false, valid: false };
  }
  const rawDiff = targetMs - nowMs;
  const isPast = rawDiff <= 0;
  const diff = Math.max(0, rawDiff);
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
    isPast,
    valid: true,
  };
}
