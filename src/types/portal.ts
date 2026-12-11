export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";

export type ResourceCategory = "note" | "old_paper" | "digital_resource";

export type NoticeCategory = "Exam" | "Event" | "Holiday" | "CSBS" | "General";

export type HolidayType = "Public" | "College" | "Exam" | "Break";

export type SubjectProgram = "CSE" | "CSBS" | "Common";

export type PopupContentMode = "message" | "image" | "both";

export interface StartupPopupConfig {
  enabled: boolean;
  contentMode: PopupContentMode;
  badgeText: string;
  title: string;
  message: string;
  imageUrl: string;
  actionLabel?: string;
  actionUrl?: string;
}

export interface QuickActionLink {
  id: string;
  title: string;
  description: string;
  url: string;
}

export interface DepartmentSettings {
  id: string;
  departmentName: string;
  shortName: string;
  collegeName: string;
  tagline: string;
  cseIntro: string;
  csbsIntro: string;
  csbsHighlights: string[];
  hodName: string;
  hodDesignation: string;
  hodQualification: string;
  hodExperience: string;
  hodPhotoUrl: string;
  hodMessage: string;
  hodAchievements: string[];
  contactEmail: string;
  blockLocation: string;
  quickLinks?: QuickActionLink[];
  sectionsByYear?: Record<string, string[]>;
  startupPopup?: StartupPopupConfig;
}

export interface Notice {
  id: string;
  title: string;
  category: NoticeCategory;
  description: string;
  date: string; // YYYY-MM-DD
  attachmentUrl?: string;
  isPinned: boolean;
}

export interface Holiday {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  type: HolidayType;
}

export interface AcademicCalendarConfig {
  id: string;
  academicYear: string;
  semesterType: "Odd" | "Even";
  semesterStartDate: string; // YYYY-MM-DD
  lastWorkingDay: string; // YYYY-MM-DD
  workingSaturdays: number[]; // e.g. [1, 3] => 1st and 3rd Saturdays are working
  holidays: Holiday[];
}

export interface FacultyDealing {
  subjectCode: string;
  subjectName: string;
  year: number;
  section: string;
}

export interface Faculty {
  id: string;
  name: string;
  designation: string;
  photoUrl: string;
  qualification: string;
  specialization: string;
  experienceYears: number;
  email: string;
  cabinNo: string;
  bio: string;
  education: string[];
  publications: string[];
  dealing: FacultyDealing[];
}

export interface SubjectResource {
  id: string;
  subjectId: string;
  category: ResourceCategory;
  title: string;
  unitOrYear: string;
  platformOrType: string;
  url: string;
  uploadedAt: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  shortName: string;
  year: 1 | 2 | 3 | 4;
  semester: number; // 1..8
  subjectType: "Theory" | "Lab";
  credits: number;
  program?: SubjectProgram;
  description: string;
}

export interface TimetableSlot {
  id: string;
  year: 1 | 2 | 3 | 4;
  semester: number;
  section: string;
  day: DayOfWeek;
  periodLabel: string;
  startTime: string;
  endTime: string;
  periodHours: 1 | 2 | 3; // 1hr = 1 class, 2hr lab = 2 classes, 3hr lab = 3 classes
  slotType: "Theory" | "Lab";
  subjectId: string;
  facultyId: string;
  roomNo: string;
}

export interface LabEquipment {
  id: string;
  name: string;
  specs: string;
  quantity: number;
  purpose: string;
}

export interface Lab {
  id: string;
  name: string;
  roomNo: string;
  subjectCode: string;
  subjectName: string;
  inchargeFacultyId: string;
  description: string;
  softwareTools: string[];
  equipment: LabEquipment[];
}

export interface PortalData {
  settings: DepartmentSettings;
  notices: Notice[];
  calendar: AcademicCalendarConfig;
  faculty: Faculty[];
  subjects: Subject[];
  resources: SubjectResource[];
  timetables: TimetableSlot[];
  labs: Lab[];
}
