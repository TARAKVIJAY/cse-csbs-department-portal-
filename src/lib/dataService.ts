import {
  DEFAULT_SECTIONS_BY_YEAR,
  DEFAULT_STARTUP_POPUP,
  SEED_DATA,
} from "@/data/seedData";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  AcademicCalendarConfig,
  DayOfWeek,
  DepartmentSettings,
  Faculty,
  Lab,
  Notice,
  PortalData,
  Subject,
  SubjectProgram,
  SubjectResource,
  TimetableSlot,
} from "@/types/portal";

const LOCAL_STORAGE_KEY = "cse_csbs_portal_data_v1";
const MEDIA_BUCKET = "cse-csbs-media";

function formatSupabaseError(error: {
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
}): Error {
  const parts = [error.message || "Database operation failed"];
  if (error.code) parts.push(`[${error.code}]`);
  if (error.details) parts.push(error.details);
  if (error.hint) parts.push(`Hint: ${error.hint}`);
  return new Error(parts.join(" — "));
}

function hydrateSettings(
  raw?: Partial<DepartmentSettings> | null
): DepartmentSettings {
  return {
    ...SEED_DATA.settings,
    ...(raw ?? {}),
    sectionsByYear: raw?.sectionsByYear ?? DEFAULT_SECTIONS_BY_YEAR,
    startupPopup: {
      ...DEFAULT_STARTUP_POPUP,
      ...(raw?.startupPopup ?? {}),
    },
  };
}

function loadLocalData(): PortalData {
  if (typeof window === "undefined") return SEED_DATA;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return SEED_DATA;
    const parsed = JSON.parse(raw) as Partial<PortalData>;
    const settings = hydrateSettings(parsed.settings);
    return {
      settings,
      notices: parsed.notices ?? SEED_DATA.notices,
      calendar: parsed.calendar ?? SEED_DATA.calendar,
      faculty: parsed.faculty ?? SEED_DATA.faculty,
      subjects: parsed.subjects ?? SEED_DATA.subjects,
      resources: parsed.resources ?? SEED_DATA.resources,
      timetables: parsed.timetables ?? SEED_DATA.timetables,
      labs: parsed.labs ?? SEED_DATA.labs,
    };
  } catch {
    return SEED_DATA;
  }
}

function saveLocalData(data: PortalData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchPortalData(): Promise<{
  data: PortalData;
  source: "supabase" | "demo";
  cloudIsEmpty: boolean;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: loadLocalData(), source: "demo", cloudIsEmpty: false };
  }

  try {
    const [
      settingsRes,
      noticesRes,
      calRes,
      facultyRes,
      subjectsRes,
      resourcesRes,
      timetablesRes,
      labsRes,
    ] = await Promise.all([
      supabase.from("department_settings").select("*").limit(1),
      supabase.from("notices").select("*").order("date", { ascending: false }),
      supabase.from("academic_calendar").select("*").limit(1),
      supabase.from("faculty").select("*").order("name"),
      supabase.from("subjects").select("*").order("year").order("code"),
      supabase.from("subject_resources").select("*").order("uploaded_at", { ascending: false }),
      supabase.from("timetables").select("*"),
      supabase.from("labs").select("*").order("room_no"),
    ]);

    const hasAnyCloudData =
      (settingsRes.data && settingsRes.data.length > 0) ||
      (subjectsRes.data && subjectsRes.data.length > 0) ||
      (facultyRes.data && facultyRes.data.length > 0);

    if (!hasAnyCloudData) {
      return { data: SEED_DATA, source: "supabase", cloudIsEmpty: true };
    }

    const rawSettings = settingsRes.data && settingsRes.data[0]?.data
      ? (settingsRes.data[0].data as Partial<DepartmentSettings>)
      : null;

    const settings: DepartmentSettings = hydrateSettings(rawSettings);

    const notices: Notice[] = (noticesRes.data || []).map((n) => ({
      id: n.id,
      title: n.title,
      category: n.category,
      description: n.description,
      date: n.date,
      attachmentUrl: n.attachment_url || undefined,
      isPinned: Boolean(n.is_pinned),
    }));

    const calRow = calRes.data && calRes.data[0];
    const calendar: AcademicCalendarConfig = calRow
      ? {
          id: calRow.id,
          academicYear: calRow.academic_year,
          semesterType: calRow.semester_type,
          semesterStartDate: calRow.semester_start_date,
          lastWorkingDay: calRow.last_working_day,
          workingSaturdays: calRow.working_saturdays || [1, 3],
          holidays: calRow.holidays || [],
        }
      : SEED_DATA.calendar;

    const faculty: Faculty[] = (facultyRes.data || []).map((f) => ({
      id: f.id,
      name: f.name,
      designation: f.designation,
      photoUrl: f.photo_url,
      qualification: f.qualification,
      specialization: f.specialization,
      experienceYears: Number(f.experience_years || 0),
      email: f.email,
      cabinNo: f.cabin_no,
      bio: f.bio,
      education: f.education || [],
      publications: f.publications || [],
      dealing: f.dealing || [],
    }));

    const subjects: Subject[] = (subjectsRes.data || []).map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      shortName: s.short_name,
      year: Number(s.year) as 1 | 2 | 3 | 4,
      semester: Number(s.semester),
      subjectType: s.subject_type,
      credits: Number(s.credits ?? 3),
      program: (s.program as SubjectProgram) || "Common",
      description: s.description || "",
    }));

    const resources: SubjectResource[] = (resourcesRes.data || []).map((r) => ({
      id: r.id,
      subjectId: r.subject_id,
      category: r.category,
      title: r.title,
      unitOrYear: r.unit_or_year,
      platformOrType: r.platform_or_type,
      url: r.url,
      uploadedAt: r.uploaded_at,
    }));

    const timetables: TimetableSlot[] = (timetablesRes.data || []).map((t) => ({
      id: t.id,
      year: Number(t.year) as 1 | 2 | 3 | 4,
      semester: Number(t.semester),
      section: t.section,
      day: t.day as DayOfWeek,
      periodLabel: t.period_label,
      startTime: t.start_time,
      endTime: t.end_time,
      periodHours: Number(t.period_hours) as 1 | 2 | 3,
      slotType: t.slot_type,
      subjectId: t.subject_id,
      facultyId: t.faculty_id,
      roomNo: t.room_no,
    }));

    const labs: Lab[] = (labsRes.data || []).map((l) => ({
      id: l.id,
      name: l.name,
      roomNo: l.room_no,
      subjectCode: l.subject_code,
      subjectName: l.subject_name,
      inchargeFacultyId: l.incharge_faculty_id,
      description: l.description,
      softwareTools: l.software_tools || [],
      equipment: l.equipment || [],
    }));

    return {
      data: {
        settings,
        notices,
        calendar,
        faculty,
        subjects,
        resources,
        timetables,
        labs,
      },
      source: "supabase",
      cloudIsEmpty: false,
    };
  } catch (err) {
    console.error("Supabase fetch failed, falling back to local data:", err);
    return { data: loadLocalData(), source: "demo", cloudIsEmpty: false };
  }
}

export async function seedAllToSupabase(data: PortalData): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    saveLocalData(data);
    return;
  }

  const checkErr = (res: {
    error: { message?: string; details?: string; hint?: string; code?: string } | null;
  }) => {
    if (res.error) throw formatSupabaseError(res.error);
  };

  checkErr(
    await supabase.from("department_settings").upsert({
      id: data.settings.id,
      data: data.settings,
    })
  );

  if (data.notices.length > 0) {
    checkErr(
      await supabase.from("notices").upsert(
        data.notices.map((n) => ({
          id: n.id,
          title: n.title,
          category: n.category,
          description: n.description,
          date: n.date,
          attachment_url: n.attachmentUrl || null,
          is_pinned: n.isPinned,
        }))
      )
    );
  }

  checkErr(
    await supabase.from("academic_calendar").upsert({
      id: data.calendar.id,
      academic_year: data.calendar.academicYear,
      semester_type: data.calendar.semesterType,
      semester_start_date: data.calendar.semesterStartDate,
      last_working_day: data.calendar.lastWorkingDay,
      working_saturdays: data.calendar.workingSaturdays,
      holidays: data.calendar.holidays,
    })
  );

  if (data.faculty.length > 0) {
    checkErr(
      await supabase.from("faculty").upsert(
        data.faculty.map((f) => ({
          id: f.id,
          name: f.name,
          designation: f.designation,
          photo_url: f.photoUrl,
          qualification: f.qualification,
          specialization: f.specialization,
          experience_years: f.experienceYears,
          email: f.email,
          cabin_no: f.cabinNo,
          bio: f.bio,
          education: f.education,
          publications: f.publications,
          dealing: f.dealing,
        }))
      )
    );
  }

  if (data.subjects.length > 0) {
    checkErr(
      await supabase.from("subjects").upsert(
        data.subjects.map((s) => ({
          id: s.id,
          code: s.code,
          name: s.name,
          short_name: s.shortName,
          year: s.year,
          semester: s.semester,
          subject_type: s.subjectType,
          credits: s.credits,
          program: s.program || "Common",
          description: s.description,
        }))
      )
    );
  }

  if (data.resources.length > 0) {
    checkErr(
      await supabase.from("subject_resources").upsert(
        data.resources.map((r) => ({
          id: r.id,
          subject_id: r.subjectId,
          category: r.category,
          title: r.title,
          unit_or_year: r.unitOrYear,
          platform_or_type: r.platformOrType,
          url: r.url,
          uploaded_at: r.uploadedAt,
        }))
      )
    );
  }

  if (data.timetables.length > 0) {
    checkErr(
      await supabase.from("timetables").upsert(
        data.timetables.map((t) => ({
          id: t.id,
          year: t.year,
          semester: t.semester,
          section: t.section,
          day: t.day,
          period_label: t.periodLabel,
          start_time: t.startTime,
          end_time: t.endTime,
          period_hours: t.periodHours,
          slot_type: t.slotType,
          subject_id: t.subjectId,
          faculty_id: t.facultyId,
          room_no: t.roomNo,
        }))
      )
    );
  }

  if (data.labs.length > 0) {
    checkErr(
      await supabase.from("labs").upsert(
        data.labs.map((l) => ({
          id: l.id,
          name: l.name,
          room_no: l.roomNo,
          subject_code: l.subjectCode,
          subject_name: l.subjectName,
          incharge_faculty_id: l.inchargeFacultyId,
          description: l.description,
          software_tools: l.softwareTools,
          equipment: l.equipment,
        }))
      )
    );
  }
}

export async function saveSettings(
  current: PortalData,
  settings: DepartmentSettings
): Promise<PortalData> {
  const updated = { ...current, settings };
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from("department_settings")
      .upsert({ id: settings.id, data: settings });
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function saveCalendar(
  current: PortalData,
  calendar: AcademicCalendarConfig
): Promise<PortalData> {
  const updated = { ...current, calendar };
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("academic_calendar").upsert({
      id: calendar.id,
      academic_year: calendar.academicYear,
      semester_type: calendar.semesterType,
      semester_start_date: calendar.semesterStartDate,
      last_working_day: calendar.lastWorkingDay,
      working_saturdays: calendar.workingSaturdays,
      holidays: calendar.holidays,
    });
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function upsertNotice(
  current: PortalData,
  notice: Notice
): Promise<PortalData> {
  const exists = current.notices.some((n) => n.id === notice.id);
  const notices = exists
    ? current.notices.map((n) => (n.id === notice.id ? notice : n))
    : [notice, ...current.notices];
  const updated = { ...current, notices };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("notices").upsert({
      id: notice.id,
      title: notice.title,
      category: notice.category,
      description: notice.description,
      date: notice.date,
      attachment_url: notice.attachmentUrl || null,
      is_pinned: notice.isPinned,
    });
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function deleteNotice(
  current: PortalData,
  id: string
): Promise<PortalData> {
  const updated = {
    ...current,
    notices: current.notices.filter((n) => n.id !== id),
  };
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("notices").delete().eq("id", id);
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function upsertFaculty(
  current: PortalData,
  item: Faculty
): Promise<PortalData> {
  const exists = current.faculty.some((f) => f.id === item.id);
  const faculty = exists
    ? current.faculty.map((f) => (f.id === item.id ? item : f))
    : [...current.faculty, item];
  const updated = { ...current, faculty };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("faculty").upsert({
      id: item.id,
      name: item.name,
      designation: item.designation,
      photo_url: item.photoUrl,
      qualification: item.qualification,
      specialization: item.specialization,
      experience_years: item.experienceYears,
      email: item.email,
      cabin_no: item.cabinNo,
      bio: item.bio,
      education: item.education,
      publications: item.publications,
      dealing: item.dealing,
    });
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function deleteFaculty(
  current: PortalData,
  id: string
): Promise<PortalData> {
  const updated = {
    ...current,
    faculty: current.faculty.filter((f) => f.id !== id),
  };
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("faculty").delete().eq("id", id);
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function upsertSubject(
  current: PortalData,
  item: Subject
): Promise<PortalData> {
  const exists = current.subjects.some((s) => s.id === item.id);
  const subjects = exists
    ? current.subjects.map((s) => (s.id === item.id ? item : s))
    : [...current.subjects, item];
  const updated = { ...current, subjects };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("subjects").upsert({
      id: item.id,
      code: item.code,
      name: item.name,
      short_name: item.shortName,
      year: item.year,
      semester: item.semester,
      subject_type: item.subjectType,
      credits: item.credits,
      program: item.program || "Common",
      description: item.description,
    });
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function deleteSubject(
  current: PortalData,
  id: string
): Promise<PortalData> {
  const updated = {
    ...current,
    subjects: current.subjects.filter((s) => s.id !== id),
    resources: current.resources.filter((r) => r.subjectId !== id),
    timetables: current.timetables.filter((t) => t.subjectId !== id),
  };
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("subjects").delete().eq("id", id);
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

async function ensureSubjectExistsInSupabase(
  current: PortalData,
  subjectId: string
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  const sub = current.subjects.find((s) => s.id === subjectId);
  if (!sub) return;
  const { error } = await supabase.from("subjects").upsert({
    id: sub.id,
    code: sub.code,
    name: sub.name,
    short_name: sub.shortName,
    year: sub.year,
    semester: sub.semester,
    subject_type: sub.subjectType,
    credits: sub.credits,
    program: sub.program || "Common",
    description: sub.description,
  });
  if (error) throw formatSupabaseError(error);
}

export async function upsertResource(
  current: PortalData,
  item: SubjectResource
): Promise<PortalData> {
  const exists = current.resources.some((r) => r.id === item.id);
  const resources = exists
    ? current.resources.map((r) => (r.id === item.id ? item : r))
    : [item, ...current.resources];
  const updated = { ...current, resources };

  const supabase = getSupabaseClient();
  if (supabase) {
    await ensureSubjectExistsInSupabase(current, item.subjectId);
    const { error } = await supabase.from("subject_resources").upsert({
      id: item.id,
      subject_id: item.subjectId,
      category: item.category,
      title: item.title,
      unit_or_year: item.unitOrYear,
      platform_or_type: item.platformOrType,
      url: item.url,
      uploaded_at: item.uploadedAt,
    });
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function deleteResource(
  current: PortalData,
  id: string
): Promise<PortalData> {
  const updated = {
    ...current,
    resources: current.resources.filter((r) => r.id !== id),
  };
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("subject_resources").delete().eq("id", id);
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function upsertTimetableSlot(
  current: PortalData,
  item: TimetableSlot
): Promise<PortalData> {
  const exists = current.timetables.some((t) => t.id === item.id);
  const timetables = exists
    ? current.timetables.map((t) => (t.id === item.id ? item : t))
    : [...current.timetables, item];
  const updated = { ...current, timetables };

  const supabase = getSupabaseClient();
  if (supabase) {
    await ensureSubjectExistsInSupabase(current, item.subjectId);
    const { error } = await supabase.from("timetables").upsert({
      id: item.id,
      year: item.year,
      semester: item.semester,
      section: item.section,
      day: item.day,
      period_label: item.periodLabel,
      start_time: item.startTime,
      end_time: item.endTime,
      period_hours: item.periodHours,
      slot_type: item.slotType,
      subject_id: item.subjectId,
      faculty_id: item.facultyId,
      room_no: item.roomNo,
    });
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function deleteTimetableSlot(
  current: PortalData,
  id: string
): Promise<PortalData> {
  const updated = {
    ...current,
    timetables: current.timetables.filter((t) => t.id !== id),
  };
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("timetables").delete().eq("id", id);
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function upsertLab(
  current: PortalData,
  item: Lab
): Promise<PortalData> {
  const exists = current.labs.some((l) => l.id === item.id);
  const labs = exists
    ? current.labs.map((l) => (l.id === item.id ? item : l))
    : [...current.labs, item];
  const updated = { ...current, labs };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("labs").upsert({
      id: item.id,
      name: item.name,
      room_no: item.roomNo,
      subject_code: item.subjectCode,
      subject_name: item.subjectName,
      incharge_faculty_id: item.inchargeFacultyId,
      description: item.description,
      software_tools: item.softwareTools,
      equipment: item.equipment,
    });
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function deleteLab(
  current: PortalData,
  id: string
): Promise<PortalData> {
  const updated = {
    ...current,
    labs: current.labs.filter((l) => l.id !== id),
  };
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("labs").delete().eq("id", id);
    if (error) throw formatSupabaseError(error);
  } else {
    saveLocalData(updated);
  }
  return updated;
}

export async function uploadMediaFile(file: File, folder: string): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      "Direct file upload requires Supabase Storage. In Demo Mode, please paste a Google Drive / external URL instead."
    );
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${folder}/${Date.now()}_${safeName}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    upsert: true,
  });
  if (error) throw formatSupabaseError(error);
  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export function resetLocalDemoData(): PortalData {
  saveLocalData(SEED_DATA);
  return SEED_DATA;
}

export function saveAllLocalData(data: PortalData): void {
  saveLocalData(data);
}
