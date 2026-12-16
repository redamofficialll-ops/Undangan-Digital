export interface OgSettingsInput {
  couple_title?: string;
  bride_name?: string;
  groom_name?: string;
  share_image?: string;
  hero_image?: string;
  bride_photo?: string;
  groom_photo?: string;
  akad_date_label?: string;
  akad_venue?: string;
  resepsi_venue?: string;
  venue_address?: string;
  event_date_iso?: string;
  updated_at?: string;
}

export interface InjectOgOptions {
  origin: string;
  requestUrl: string;
  settings?: OgSettingsInput | null;
  guestName?: string | null;
  isAdminRoute?: boolean;
}

export const DEFAULT_COUPLE_SHARE_IMAGE =
  '/src/assets/images/gallery_prewed_garden_1795534646462.jpg';

const SITE_BRAND_NAME = 'Ojak & Dea By YouthCreative';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function shortenPersonName(fullName: string): string {
  const clean = fullName.trim();
  if (!clean) return '';
  const withoutDegree = clean.split(',')[0].trim();
  const firstTwo = withoutDegree.split(/\s+/).slice(0, 2).join(' ');
  return firstTwo || clean;
}

export function resolveAbsoluteOgUrl(rawPath: string | undefined, origin: string): string {
  const trimmed = (rawPath || '').trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const cleanOrigin = origin.trim().replace(/\/+$/, '');
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return cleanOrigin ? `${cleanOrigin}${normalizedPath}` : normalizedPath;
}

export function pickOgImagePath(settings?: OgSettingsInput | null): string {
  const candidates = [
    settings?.share_image,
    settings?.hero_image,
    settings?.bride_photo,
    settings?.groom_photo,
    DEFAULT_COUPLE_SHARE_IMAGE,
  ];
  for (const c of candidates) {
    const t = (c || '').trim();
    if (t && !t.startsWith('data:') && !t.startsWith('blob:')) {
      return t;
    }
  }
  return DEFAULT_COUPLE_SHARE_IMAGE;
}

function inferImageMime(url: string): string {
  const clean = url.split('?')[0].toLowerCase();
  if (clean.endsWith('.png')) return 'image/png';
  if (clean.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

export function injectOgMetaTags(html: string, options: InjectOgOptions): string {
  const cleanOrigin = options.origin.trim().replace(/\/+$/, '');
  const settings = options.settings || {};
  const coupleTitle = (settings.couple_title || '').trim() || 'Delia & Rojak';
  const brideShort = shortenPersonName(settings.bride_name || '') || 'Delia Jeni Armandani';
  const groomShort = shortenPersonName(settings.groom_name || '') || 'Abdul Rojak';
  const guestName = (options.guestName || '').trim();
  const dateLabel = (settings.akad_date_label || '').trim();
  const venueLabel =
    (settings.akad_venue || settings.resepsi_venue || settings.venue_address || '').trim();

  const titleText = options.isAdminRoute
    ? `Portal Mempelai — ${SITE_BRAND_NAME}`
    : guestName
      ? `Kepada Yth. ${guestName} — Undangan ${coupleTitle}`
      : coupleTitle.toLowerCase().includes('ojak')
        ? `Undangan Pernikahan ${SITE_BRAND_NAME}`
        : `Undangan Pernikahan ${coupleTitle} — ${SITE_BRAND_NAME}`;

  const dateSnippet = dateLabel ? ` pada ${dateLabel}` : '';
  const venueSnippet = venueLabel ? ` di ${venueLabel}` : '';

  const descriptionText = guestName
    ? `Assalamu'alaikum Wr. Wb. Tanpa mengurangi rasa hormat, kami mengundang ${guestName} untuk menghadiri acara pernikahan ${brideShort} & ${groomShort}${dateSnippet}${venueSnippet}.`
    : `Assalamu'alaikum Wr. Wb. Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan ${brideShort} & ${groomShort}${dateSnippet}${venueSnippet}.`;

  const chosenImagePath = pickOgImagePath(settings);
  const absoluteImageUrl = resolveAbsoluteOgUrl(chosenImagePath, cleanOrigin);
  const canonicalUrl = options.requestUrl.trim() || cleanOrigin || '/';
  const imageMime = inferImageMime(absoluteImageUrl);
  const isComposedOg = chosenImagePath.includes('og-couple-');
  const imageAlt = `Foto kedua mempelai ${coupleTitle} — ${SITE_BRAND_NAME}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Pernikahan ${coupleTitle}`,
    description: descriptionText,
    ...(settings.event_date_iso ? { startDate: settings.event_date_iso } : {}),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    ...(venueLabel || settings.venue_address
      ? {
          location: {
            '@type': 'Place',
            name: venueLabel || settings.venue_address,
            ...(settings.venue_address ? { address: settings.venue_address } : {}),
          },
        }
      : {}),
    ...(absoluteImageUrl ? { image: [absoluteImageUrl] } : {}),
    organizer: {
      '@type': 'Person',
      name: coupleTitle,
    },
  };

  const lines: string[] = [
    `<title>${escapeHtmlAttr(titleText)}</title>`,
    `    <meta name="description" content="${escapeHtmlAttr(descriptionText)}" />`,
    `    <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:locale" content="id_ID" />`,
    `    <meta property="og:site_name" content="${escapeHtmlAttr(SITE_BRAND_NAME)}" />`,
    `    <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `    <meta property="og:title" content="${escapeHtmlAttr(titleText)}" />`,
    `    <meta property="og:description" content="${escapeHtmlAttr(descriptionText)}" />`,
  ];

  if (absoluteImageUrl) {
    lines.push(`    <meta property="og:image" content="${escapeHtmlAttr(absoluteImageUrl)}" />`);
    if (absoluteImageUrl.startsWith('https://')) {
      lines.push(
        `    <meta property="og:image:secure_url" content="${escapeHtmlAttr(absoluteImageUrl)}" />`
      );
    }
    lines.push(`    <meta property="og:image:type" content="${escapeHtmlAttr(imageMime)}" />`);
    if (isComposedOg) {
      lines.push(`    <meta property="og:image:width" content="1200" />`);
      lines.push(`    <meta property="og:image:height" content="630" />`);
    }
    lines.push(`    <meta property="og:image:alt" content="${escapeHtmlAttr(imageAlt)}" />`);
  }

  lines.push(`    <meta name="twitter:card" content="summary_large_image" />`);
  lines.push(`    <meta name="twitter:title" content="${escapeHtmlAttr(titleText)}" />`);
  lines.push(`    <meta name="twitter:description" content="${escapeHtmlAttr(descriptionText)}" />`);
  if (absoluteImageUrl) {
    lines.push(`    <meta name="twitter:image" content="${escapeHtmlAttr(absoluteImageUrl)}" />`);
    lines.push(`    <meta name="twitter:image:alt" content="${escapeHtmlAttr(imageAlt)}" />`);
  }
  lines.push(`    <script type="application/ld+json">${escapeJsonLd(jsonLd)}</script>`);

  const replacementBlock = `<!-- OG_META_START -->\n    ${lines.join('\n')}\n    <!-- OG_META_END -->`;
  const markerRegex = /<!--\s*OG_META_START\s*-->[\s\S]*?<!--\s*OG_META_END\s*-->/;

  if (markerRegex.test(html)) {
    return html.replace(markerRegex, replacementBlock);
  }

  // Fallback if HTML doesn't contain markers
  return html.replace('</head>', `    ${replacementBlock}\n  </head>`);
}
