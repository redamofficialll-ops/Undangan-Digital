import { WeddingSettings } from '../types';

const DEFAULT_SEED_BRIDE = 'Anindya Larasati, S.Ars';
const DEFAULT_SEED_GROOM = 'Pramudya Bagaskara, S.T.';
const DEFAULT_SEED_COUPLE = 'Anindya & Pramudya';

export interface WhatsAppInviteOptions {
  recipientName?: string | null;
  inviteLink: string;
  settings?: Partial<WeddingSettings> | null;
}

export function resolveWhatsAppNames(settings?: Partial<WeddingSettings> | null) {
  const rawBride = (settings?.bride_name || '').trim();
  const rawGroom = (settings?.groom_name || '').trim();
  const rawCouple = (settings?.couple_title || '').trim();

  const brideFullName =
    rawBride && rawBride !== DEFAULT_SEED_BRIDE ? rawBride : 'Delia Jeni Armandani';
  const groomFullName =
    rawGroom && rawGroom !== DEFAULT_SEED_GROOM ? rawGroom : 'Abdul Rojak';
  const coupleSignature =
    rawCouple && rawCouple !== DEFAULT_SEED_COUPLE ? rawCouple : 'Delia & Rojak';

  return {
    brideFullName,
    groomFullName,
    coupleSignature,
  };
}

export function buildWhatsAppInviteMessage({
  recipientName,
  inviteLink,
  settings,
}: WhatsAppInviteOptions): string {
  const toName = (recipientName || '').trim() || 'Bapak/Ibu/Saudara/i';
  const { brideFullName, groomFullName, coupleSignature } = resolveWhatsAppNames(settings);
  const cleanLink = inviteLink.trim();

  return [
    'Kepada Yth. ',
    toName,
    '________________________',
    '',
    "Assalamu'alaikum Wr. Wb.",
    '',
    'Bismillahirahmanirrahim.',
    'Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i, teman sekaligus sahabat, untuk menghadiri acara pernikahan kami:',
    '',
    brideFullName,
    '         &',
    groomFullName,
    '',
    'Berikut klik link untuk info lengkap dari acara kami :',
    cleanLink,
    '',
    'Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan untuk hadir dan memberikan doa restu.',
    '',
    '',
    "Wassalamu'alaikum Wr. Wb.",
    '',
    'Terima Kasih..',
    '',
    'Hormat kami,',
    coupleSignature,
    '________________________',
  ].join('\n');
}

export function normalizeWhatsAppPhone(rawPhone?: string | null): string {
  if (!rawPhone) return '';
  let digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith('8')) {
    digits = `62${digits}`;
  }
  return digits.length >= 9 ? digits : '';
}

export function buildWhatsAppSendUrl(message: string, rawPhone?: string | null): string {
  const phone = normalizeWhatsAppPhone(rawPhone);
  const encodedText = encodeURIComponent(message);
  if (phone) {
    return `https://api.whatsapp.com/send?phone=${phone}&text=${encodedText}`;
  }
  return `https://api.whatsapp.com/send?text=${encodedText}`;
}
