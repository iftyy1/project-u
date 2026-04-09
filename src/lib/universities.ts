export interface University {
  name: string;
  domain: string;
}

export const UNIVERSITIES: University[] = [
  { name: "North South University", domain: "northsouth.edu" },
  { name: "BRAC University", domain: "g.bracu.ac.bd" },
  { name: "Independent University, Bangladesh", domain: "iub.edu.bd" },
  {
    name: "American International University-Bangladesh",
    domain: "aiub.edu",
  },
  { name: "East West University", domain: "ewubd.edu" },
  { name: "United International University", domain: "uiu.ac.bd" },
  { name: "Daffodil International University", domain: "diu.edu.bd" },
  {
    name: "Ahsanullah University of Science and Technology",
    domain: "aust.edu",
  },
];

export function getUniversityByName(name: string): University | undefined {
  return UNIVERSITIES.find((u) => u.name === name);
}

export function getUniversityByDomain(domain: string): University | undefined {
  return UNIVERSITIES.find((u) => u.domain === domain);
}

export function validateEmailDomain(
  email: string,
  universityName: string
): boolean {
  const university = getUniversityByName(universityName);
  if (!university) return false;

  const emailDomain = email.split("@")[1]?.toLowerCase();
  return emailDomain === university.domain.toLowerCase();
}

export function getEmailDomain(email: string): string {
  return email.split("@")[1]?.toLowerCase() ?? "";
}
