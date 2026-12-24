export interface TeamMember {
  id: string;
  name: string;
  role: string;
  focus: string;
  quote: string;
  location: string;
  email: string;
  vcard: string;
  image: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "tm-arnost",
    name: "Arnošt Dobrucký",
    role: "Founder & CEO",
    focus: "Full-stack engineering, product, and the Guard permission boundary.",
    quote: "All in one control for everything — without giving up the final say.",
    location: "Slovakia",
    email: "arnost.dobrucky@helpex.dev",
    vcard: "https://contacts.helpex.dev/arnost.vcf",
    image: "",
  },
];

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}
