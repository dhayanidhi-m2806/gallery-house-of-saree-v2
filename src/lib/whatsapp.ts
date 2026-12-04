import { getSettings } from './content';

/** wa.me link for the business chat, with the pre-filled message from Admin → Settings. */
export function whatsappUrl(message?: string): string {
  const s = getSettings();
  return `https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(message ?? s.whatsappMessage)}`;
}
