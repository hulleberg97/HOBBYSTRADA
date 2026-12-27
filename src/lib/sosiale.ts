/** Profilene som vises som runde knapper i bunnen. En profil uten adresse vises ikke. */
export const SOSIALE: { navn: "Instagram" | "TikTok" | "Facebook"; href: string | null }[] = [
  { navn: "Instagram", href: "https://www.instagram.com/hobbystrada" },
  { navn: "TikTok", href: "https://www.tiktok.com/@hobbystrada" },
  { navn: "Facebook", href: null }, // Venter på adressen til siden fra eieren
];
