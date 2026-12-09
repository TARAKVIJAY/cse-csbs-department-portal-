import { DEFAULT_SECTIONS_BY_YEAR } from "@/data/seedData";
import { DepartmentSettings, TimetableSlot } from "@/types/portal";

export function normalizeSectionName(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, "-");
  if (!cleaned) return "";
  // Single letter convenience (e.g. "A" -> "CSE-A")
  if (/^[A-Z]$/.test(cleaned)) {
    return `CSE-${cleaned}`;
  }
  return cleaned;
}

export function getSectionsForYear(
  settings: DepartmentSettings,
  timetables: TimetableSlot[],
  year: number
): string[] {
  const configured = settings.sectionsByYear?.[String(year)];
  if (Array.isArray(configured)) {
    return configured.map(normalizeSectionName).filter(Boolean);
  }

  const base = [...(DEFAULT_SECTIONS_BY_YEAR[String(year)] ?? ["CSE-A", "CSBS"])];
  const fromData = timetables
    .filter((t) => t.year === year)
    .map((t) => normalizeSectionName(t.section))
    .filter(Boolean);

  for (const sec of fromData) {
    if (!base.includes(sec)) {
      base.push(sec);
    }
  }
  return base;
}

export function formatSectionLabel(section: string): string {
  return normalizeSectionName(section) || "CSE-A";
}

export function getBranchForSection(section: string): "CSE" | "CSBS" {
  return normalizeSectionName(section).includes("CSBS") ? "CSBS" : "CSE";
}
