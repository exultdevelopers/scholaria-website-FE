/**
 * Contact details used by the enquiry form, WhatsApp links and programme pages.
 * Change them here only. The static links in index.html (contact cards, footer) use the same values.
 */
export const CONTACT = {
  email: 'Scholariaeduzone@gmail.com',
  /** International format, digits only, as wa.me expects. */
  whatsapp: '918921565598',
  phoneDisplay: '+91 89215 65598',
  site: 'scholariaeduzone.com',
};

/** Line appended to every email and WhatsApp message so the team knows where it came from. */
export const SOURCE_NOTE = `Sent from the enquiry form on the Scholaria Eduzone website (${CONTACT.site})`;

/** wa.me chat link with a pre-filled message. */
export const whatsappUrl = (text) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
