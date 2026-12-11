"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  BellRing,
  BookOpen,
  CalendarDays,
  CloudUpload,
  Database,
  Download,
  Eye,
  FlaskConical,
  Layers,
  Link2,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { PopupNoticeView } from "@/components/StartupPopupModal";
import { usePortalData } from "@/context/PortalDataContext";
import {
  DEFAULT_QUICK_LINKS,
  DEFAULT_SECTIONS_BY_YEAR,
  DEFAULT_STARTUP_POPUP,
  SEED_DATA,
} from "@/data/seedData";
import {
  deleteFaculty,
  deleteLab,
  deleteNotice,
  deleteResource,
  deleteSubject,
  deleteTimetableSlot,
  resetLocalDemoData,
  saveAllLocalData,
  saveCalendar,
  saveSettings,
  seedAllToSupabase,
  uploadMediaFile,
  upsertFaculty,
  upsertLab,
  upsertNotice,
  upsertResource,
  upsertSubject,
  upsertTimetableSlot,
} from "@/lib/dataService";
import {
  formatSectionLabel,
  getSectionsForYear,
  normalizeSectionName,
} from "@/lib/sections";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  DayOfWeek,
  Faculty,
  HolidayType,
  Lab,
  LabEquipment,
  NoticeCategory,
  PopupContentMode,
  PortalData,
  QuickActionLink,
  ResourceCategory,
  StartupPopupConfig,
  Subject,
  SubjectProgram,
} from "@/types/portal";

type AdminTab =
  | "popup"
  | "dept"
  | "links"
  | "calendar"
  | "faculty"
  | "subjects"
  | "timetable"
  | "labs"
  | "notices";

const DAYS: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getErrMsg(err: unknown, fallback: string): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
}

export default function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const { data, setData, source, cloudIsEmpty, refreshData } = usePortalData();
  const [tab, setTab] = useState<AdminTab>("subjects");
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  const notify = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 5000);
  };

  // --- DEPT, LINKS & POPUP STATE ---
  const [deptForm, setDeptForm] = useState(data.settings);
  const [quickLinksForm, setQuickLinksForm] = useState<QuickActionLink[]>(
    data.settings.quickLinks && data.settings.quickLinks.length > 0
      ? data.settings.quickLinks
      : DEFAULT_QUICK_LINKS
  );
  const [popupForm, setPopupForm] = useState<StartupPopupConfig>(
    data.settings.startupPopup ?? DEFAULT_STARTUP_POPUP
  );
  const [previewPopupOpen, setPreviewPopupOpen] = useState(false);

  // --- CALENDAR & HOLIDAY STATE ---
  const [calForm, setCalForm] = useState(data.calendar);

  useEffect(() => {
    setDeptForm(data.settings);
    setQuickLinksForm(
      data.settings.quickLinks && data.settings.quickLinks.length > 0
        ? data.settings.quickLinks
        : DEFAULT_QUICK_LINKS
    );
    setPopupForm(data.settings.startupPopup ?? DEFAULT_STARTUP_POPUP);
    setCalForm(data.calendar);
  }, [data.settings, data.calendar]);

  const [holDate, setHolDate] = useState("");
  const [holTitle, setHolTitle] = useState("");
  const [holType, setHolType] = useState<HolidayType>("Public");

  // --- FACULTY FORM STATE ---
  const [facName, setFacName] = useState("");
  const [facDesig, setFacDesig] = useState("Assistant Professor");
  const [facQual, setFacQual] = useState("");
  const [facSpec, setFacSpec] = useState("");
  const [facExp, setFacExp] = useState("5");
  const [facEmail, setFacEmail] = useState("");
  const [facCabin, setFacCabin] = useState("");
  const [facPhoto, setFacPhoto] = useState("/images/fac-male-1.svg");
  const [facBio, setFacBio] = useState("");
  const [facEdu, setFacEdu] = useState("");
  const [facDealingStr, setFacDealingStr] = useState("");

  // --- SUBJECT & RESOURCE FORM STATE ---
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [subCode, setSubCode] = useState("");
  const [subName, setSubName] = useState("");
  const [subShort, setSubShort] = useState("");
  const [subYear, setSubYear] = useState<1 | 2 | 3 | 4>(2);
  const [subSem, setSubSem] = useState(4);
  const [subType, setSubType] = useState<"Theory" | "Lab">("Theory");
  const [subCredits, setSubCredits] = useState(3);
  const [subProgram, setSubProgram] = useState<SubjectProgram>("Common");
  const [subDesc, setSubDesc] = useState("");

  const [resSubjectId, setResSubjectId] = useState(data.subjects[0]?.id || "");
  const [resCategory, setResCategory] = useState<ResourceCategory>("note");
  const [resTitle, setResTitle] = useState("");
  const [resUnitOrYear, setResUnitOrYear] = useState("");
  const [resPlatform, setResPlatform] = useState("PDF Notes");
  const [resUrl, setResUrl] = useState("");

  // --- TIMETABLE & SECTIONS FORM STATE ---
  const [ttYear, setTtYear] = useState<1 | 2 | 3 | 4>(2);
  const [ttSem, setTtSem] = useState(4);
  const [ttSection, setTtSection] = useState("CSE-A");
  const [newSectionInput, setNewSectionInput] = useState("");
  const [ttDay, setTtDay] = useState<DayOfWeek>("Mon");
  const [ttStart, setTtStart] = useState("09:00");
  const [ttEnd, setTtEnd] = useState("10:00");
  const [ttHours, setTtHours] = useState<1 | 2 | 3>(1);
  const [ttSlotType, setTtSlotType] = useState<"Theory" | "Lab">("Theory");
  const [ttSubjectId, setTtSubjectId] = useState(data.subjects[0]?.id || "");
  const [ttFacultyId, setTtFacultyId] = useState(data.faculty[0]?.id || "");
  const [ttRoom, setTtRoom] = useState("C-301");

  const ttYearSections = useMemo(
    () => getSectionsForYear(data.settings, data.timetables, ttYear),
    [data.settings, data.timetables, ttYear]
  );

  useEffect(() => {
    if (ttYearSections.length > 0 && !ttYearSections.includes(normalizeSectionName(ttSection))) {
      setTtSection(ttYearSections[0]);
    }
  }, [ttYearSections, ttSection]);

  // --- LAB FORM STATE ---
  const [labName, setLabName] = useState("");
  const [labRoom, setLabRoom] = useState("");
  const [labSubCode, setLabSubCode] = useState("");
  const [labSubName, setLabSubName] = useState("");
  const [labIncharge, setLabIncharge] = useState(data.faculty[0]?.id || "");
  const [labDesc, setLabDesc] = useState("");
  const [labTools, setLabTools] = useState("");
  const [eqTargetLabId, setEqTargetLabId] = useState(data.labs[0]?.id || "");
  const [eqName, setEqName] = useState("");
  const [eqSpecs, setEqSpecs] = useState("");
  const [eqQty, setEqQty] = useState("10");
  const [eqPurpose, setEqPurpose] = useState("");

  // --- NOTICE FORM STATE ---
  const [notTitle, setNotTitle] = useState("");
  const [notCategory, setNotCategory] = useState<NoticeCategory>("General");
  const [notDesc, setNotDesc] = useState("");
  const [notDate, setNotDate] = useState(new Date().toISOString().slice(0, 10));
  const [notPinned, setNotPinned] = useState(false);
  const [notUrl, setNotUrl] = useState("");

  const handleSeedCloud = async () => {
    setBusy(true);
    try {
      await seedAllToSupabase(SEED_DATA);
      await refreshData();
      notify("ok", "Starter CSE & CSBS data seeded to your Cloud Database!");
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to seed database"));
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (
    file: File,
    folder: string,
    onUrl: (url: string) => void
  ) => {
    setBusy(true);
    try {
      const publicUrl = await uploadMediaFile(file, folder);
      onUrl(publicUrl);
      notify("ok", "File uploaded to Supabase Storage!");
    } catch (err) {
      notify("err", getErrMsg(err, "Upload failed"));
    } finally {
      setBusy(false);
    }
  };

  // Startup Popup Toggle & Save
  const handleTogglePopupEnabled = async () => {
    const nextPopup: StartupPopupConfig = {
      ...popupForm,
      enabled: !popupForm.enabled,
    };
    setPopupForm(nextPopup);
    setBusy(true);
    try {
      const updated = await saveSettings(data, {
        ...data.settings,
        startupPopup: nextPopup,
      });
      setData(updated);
      notify(
        "ok",
        nextPopup.enabled
          ? "Startup Pop-Up is now ON! Configure details below and click Save."
          : "Startup Pop-Up is now OFF and hidden from visitors."
      );
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to update popup status"));
    } finally {
      setBusy(false);
    }
  };

  const handleSavePopup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await saveSettings(data, {
        ...data.settings,
        startupPopup: popupForm,
      });
      setData(updated);
      notify("ok", "Startup Pop-Up settings saved!");
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to save popup settings"));
    } finally {
      setBusy(false);
    }
  };

  // Save Dept & HOD
  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await saveSettings(data, {
        ...deptForm,
        quickLinks: quickLinksForm,
        sectionsByYear: data.settings.sectionsByYear ?? DEFAULT_SECTIONS_BY_YEAR,
        startupPopup: popupForm,
      });
      setData(updated);
      notify("ok", "Department & HOD spotlight saved!");
    } catch (err) {
      notify("err", getErrMsg(err, "Save failed"));
    } finally {
      setBusy(false);
    }
  };

  // Save Bottom Quick Links
  const handleSaveQuickLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const cleaned = quickLinksForm
        .map((q) => ({
          ...q,
          title: q.title.trim(),
          description: q.description.trim(),
          url: q.url.trim(),
        }))
        .filter((q) => q.title && q.url);

      const updated = await saveSettings(data, {
        ...data.settings,
        ...deptForm,
        quickLinks: cleaned,
        sectionsByYear: data.settings.sectionsByYear ?? DEFAULT_SECTIONS_BY_YEAR,
      });
      setData(updated);
      setQuickLinksForm(cleaned);
      notify("ok", "Bottom form links & display names saved!");
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to save links"));
    } finally {
      setBusy(false);
    }
  };

  // Add / Delete Section for selected Year
  const handleAddSectionForYear = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeSectionName(newSectionInput);
    if (!normalized) return;

    const currentMap = {
      ...DEFAULT_SECTIONS_BY_YEAR,
      ...(data.settings.sectionsByYear ?? {}),
    };
    const existingList = getSectionsForYear(data.settings, data.timetables, ttYear);
    if (existingList.includes(normalized)) {
      notify("err", `Section ${normalized} already exists in Year ${ttYear}.`);
      return;
    }

    const nextMap = {
      ...currentMap,
      [String(ttYear)]: [...existingList, normalized],
    };

    setBusy(true);
    try {
      const updated = await saveSettings(data, {
        ...data.settings,
        sectionsByYear: nextMap,
      });
      setData(updated);
      setTtSection(normalized);
      setNewSectionInput("");
      notify("ok", `Added section ${normalized} to Year ${ttYear}!`);
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to add section"));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSectionForYear = async (secToDelete: string) => {
    const existingList = getSectionsForYear(data.settings, data.timetables, ttYear);
    if (existingList.length <= 1) {
      notify("err", `Year ${ttYear} must keep at least 1 section.`);
      return;
    }

    const nextList = existingList.filter((s) => s !== secToDelete);
    const currentMap = {
      ...DEFAULT_SECTIONS_BY_YEAR,
      ...(data.settings.sectionsByYear ?? {}),
    };
    const nextMap = {
      ...currentMap,
      [String(ttYear)]: nextList,
    };

    setBusy(true);
    try {
      const updated = await saveSettings(data, {
        ...data.settings,
        sectionsByYear: nextMap,
      });
      setData(updated);
      if (normalizeSectionName(ttSection) === secToDelete && nextList.length > 0) {
        setTtSection(nextList[0]);
      }
      notify("ok", `Removed section ${secToDelete} from Year ${ttYear}.`);
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to delete section"));
    } finally {
      setBusy(false);
    }
  };

  // Calendar & Holidays
  const handleSaveCal = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await saveCalendar(data, calForm);
      setData(updated);
      notify("ok", "Academic Calendar & Last Working Day updated!");
    } catch (err) {
      notify("err", getErrMsg(err, "Save failed"));
    } finally {
      setBusy(false);
    }
  };

  const handleAddHoliday = async () => {
    if (!holDate || !holTitle.trim()) return;
    const nextCal = {
      ...calForm,
      holidays: [
        ...calForm.holidays,
        { id: `hol-${Date.now()}`, date: holDate, title: holTitle.trim(), type: holType },
      ],
    };
    setCalForm(nextCal);
    setHolDate("");
    setHolTitle("");
    setBusy(true);
    try {
      const updated = await saveCalendar(data, nextCal);
      setData(updated);
      notify("ok", "Holiday added & synced with Attendance Calculator!");
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to add holiday"));
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveHoliday = async (id: string) => {
    const nextCal = {
      ...calForm,
      holidays: calForm.holidays.filter((h) => h.id !== id),
    };
    setCalForm(nextCal);
    setBusy(true);
    try {
      const updated = await saveCalendar(data, nextCal);
      setData(updated);
      notify("ok", "Holiday removed.");
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to remove holiday"));
    } finally {
      setBusy(false);
    }
  };

  // Faculty
  const handleAddFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facName.trim()) return;
    const dealing = facDealingStr
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [subjectCode = "CSE", subjectName = "Subject", y = "2", section = "CSE-A"] =
          line.split("|").map((p) => p.trim());
        return { subjectCode, subjectName, year: Number(y) || 2, section };
      });

    const newFac: Faculty = {
      id: `fac-${Date.now()}`,
      name: facName.trim(),
      designation: facDesig.trim(),
      photoUrl: facPhoto.trim() || "/images/fac-male-1.svg",
      qualification: facQual.trim() || "M.Tech (CSE)",
      specialization: facSpec.trim() || "AI, Data Science & Cloud Systems",
      experienceYears: Number(facExp) || 0,
      email: facEmail.trim() || "faculty@vnrvjiet.in",
      cabinNo: facCabin.trim() || "C-210",
      bio: facBio.trim() || "Faculty member in the Department of CSE & CSBS.",
      education: facEdu
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      publications: [],
      dealing,
    };

    setBusy(true);
    try {
      const updated = await upsertFaculty(data, newFac);
      setData(updated);
      setFacName("");
      setFacQual("");
      setFacSpec("");
      setFacBio("");
      setFacEdu("");
      setFacDealingStr("");
      notify("ok", `Added faculty member: ${newFac.name}`);
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to save faculty"));
    } finally {
      setBusy(false);
    }
  };

  // Subjects & Resources
  const resetSubjectForm = () => {
    setEditingSubjectId(null);
    setSubCode("");
    setSubName("");
    setSubShort("");
    setSubYear(2);
    setSubSem(4);
    setSubType("Theory");
    setSubCredits(3);
    setSubProgram("Common");
    setSubDesc("");
  };

  const handleStartEditSubject = (sub: Subject) => {
    setEditingSubjectId(sub.id);
    setSubCode(sub.code);
    setSubName(sub.name);
    setSubShort(sub.shortName);
    setSubYear(sub.year);
    setSubSem(sub.semester);
    setSubType(sub.subjectType);
    setSubCredits(sub.credits);
    setSubProgram(sub.program || "Common");
    setSubDesc(sub.description);
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subCode.trim() || !subName.trim()) return;
    const subjectPayload: Subject = {
      id:
        editingSubjectId ||
        `sub-${subCode.trim().toLowerCase().replace(/[^a-z0-9]/g, "")}-${Date.now()}`,
      code: subCode.trim().toUpperCase(),
      name: subName.trim(),
      shortName: subShort.trim() || subCode.trim().toUpperCase(),
      year: subYear,
      semester: subSem,
      subjectType: subType,
      credits: subCredits,
      program: subProgram,
      description: subDesc.trim(),
    };
    setBusy(true);
    try {
      const updated = await upsertSubject(data, subjectPayload);
      setData(updated);
      setResSubjectId(subjectPayload.id);
      const wasEdit = Boolean(editingSubjectId);
      resetSubjectForm();
      notify(
        "ok",
        wasEdit
          ? `Updated subject ${subjectPayload.code} (${subjectPayload.name}).`
          : `Subject ${subjectPayload.code} added for Year ${subjectPayload.year}.`
      );
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to save subject"));
    } finally {
      setBusy(false);
    }
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resSubjectId || !resTitle.trim() || !resUrl.trim()) return;
    setBusy(true);
    try {
      const updated = await upsertResource(data, {
        id: `res-${Date.now()}`,
        subjectId: resSubjectId,
        category: resCategory,
        title: resTitle.trim(),
        unitOrYear: resUnitOrYear.trim() || "General",
        platformOrType: resPlatform.trim() || "Link",
        url: resUrl.trim(),
        uploadedAt: new Date().toISOString().slice(0, 10),
      });
      setData(updated);
      setResTitle("");
      setResUnitOrYear("");
      setResUrl("");
      notify("ok", "Study resource added & live for all sections!");
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to add resource"));
    } finally {
      setBusy(false);
    }
  };

  // Timetable
  const handleAddTimetableSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ttSubjectId) return;
    const normalizedSec = normalizeSectionName(ttSection) || ttYearSections[0] || "CSE-A";
    setBusy(true);
    try {
      const updated = await upsertTimetableSlot(data, {
        id: `tt-${Date.now()}`,
        year: ttYear,
        semester: ttSem,
        section: normalizedSec,
        day: ttDay,
        periodLabel: ttHours > 1 ? `${ttHours}hr Lab` : "Period",
        startTime: ttStart,
        endTime: ttEnd,
        periodHours: ttHours,
        slotType: ttSlotType,
        subjectId: ttSubjectId,
        facultyId: ttFacultyId,
        roomNo: ttRoom.trim() || "C-301",
      });
      setData(updated);
      notify("ok", `Added ${ttHours}hr slot on ${ttDay} for Year ${ttYear} ${normalizedSec}`);
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to add timetable slot"));
    } finally {
      setBusy(false);
    }
  };

  // Labs & Equipment
  const handleAddLab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!labName.trim() || !labRoom.trim()) return;
    const newLab: Lab = {
      id: `lab-${Date.now()}`,
      name: labName.trim(),
      roomNo: labRoom.trim(),
      subjectCode: labSubCode.trim().toUpperCase(),
      subjectName: labSubName.trim(),
      inchargeFacultyId: labIncharge,
      description: labDesc.trim(),
      softwareTools: labTools
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      equipment: [],
    };
    setBusy(true);
    try {
      const updated = await upsertLab(data, newLab);
      setData(updated);
      setEqTargetLabId(newLab.id);
      setLabName("");
      setLabRoom("");
      setLabSubCode("");
      setLabSubName("");
      setLabDesc("");
      setLabTools("");
      notify("ok", `Added Lab: ${newLab.name}`);
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to add lab"));
    } finally {
      setBusy(false);
    }
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetLab = data.labs.find((l) => l.id === eqTargetLabId);
    if (!targetLab || !eqName.trim()) return;
    const newEq: LabEquipment = {
      id: `eq-${Date.now()}`,
      name: eqName.trim(),
      specs: eqSpecs.trim(),
      quantity: Number(eqQty) || 1,
      purpose: eqPurpose.trim(),
    };
    const updatedLab: Lab = {
      ...targetLab,
      equipment: [...targetLab.equipment, newEq],
    };
    setBusy(true);
    try {
      const updated = await upsertLab(data, updatedLab);
      setData(updated);
      setEqName("");
      setEqSpecs("");
      setEqPurpose("");
      notify("ok", `Equipment added to ${targetLab.name}`);
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to add equipment"));
    } finally {
      setBusy(false);
    }
  };

  // Notices
  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notTitle.trim() || !notDesc.trim()) return;
    setBusy(true);
    try {
      const updated = await upsertNotice(data, {
        id: `notice-${Date.now()}`,
        title: notTitle.trim(),
        category: notCategory,
        description: notDesc.trim(),
        date: notDate,
        attachmentUrl: notUrl.trim() || undefined,
        isPinned: notPinned,
      });
      setData(updated);
      setNotTitle("");
      setNotDesc("");
      setNotUrl("");
      notify("ok", "Notice published on Home Notice Board!");
    } catch (err) {
      notify("err", getErrMsg(err, "Failed to publish notice"));
    } finally {
      setBusy(false);
    }
  };

  // Backup Export / Import
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cse-csbs-portal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PortalData;
      if (!parsed.settings || !parsed.subjects) {
        throw new Error("Invalid backup file format");
      }
      if (isSupabaseConfigured) {
        await seedAllToSupabase(parsed);
      } else {
        saveAllLocalData(parsed);
      }
      setData(parsed);
      notify("ok", "Backup JSON imported successfully!");
    } catch (err) {
      notify("err", getErrMsg(err, "Import failed"));
    }
  };

  const handleResetDemo = () => {
    const reset = resetLocalDemoData();
    setData(reset);
    setDeptForm(reset.settings);
    setPopupForm(reset.settings.startupPopup ?? DEFAULT_STARTUP_POPUP);
    setCalForm(reset.calendar);
    notify("ok", "Demo data reset to factory defaults.");
  };

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "popup", label: "Startup Popup", icon: BellRing },
    { id: "subjects", label: "Subjects & Notes", icon: BookOpen },
    { id: "timetable", label: "Timetable & Sections", icon: CalendarDays },
    { id: "calendar", label: "Holidays & LWD", icon: CalendarDays },
    { id: "faculty", label: "Faculty", icon: Users },
    { id: "labs", label: "Labs & Equipment", icon: FlaskConical },
    { id: "notices", label: "Notices & Backup", icon: Bell },
    { id: "links", label: "Bottom Links", icon: Link2 },
    { id: "dept", label: "Dept & HOD", icon: Settings },
  ];

  const filteredTimetable = data.timetables.filter(
    (t) =>
      t.year === ttYear &&
      normalizeSectionName(t.section) === normalizeSectionName(ttSection)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Live Preview Modal for Startup Popup */}
      {previewPopupOpen && (
        <PopupNoticeView
          popup={popupForm}
          onClose={() => setPreviewPopupOpen(false)}
        />
      )}

      {/* Top Admin Header */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-400">
              <Database className="h-3.5 w-3.5" />
              {source === "supabase"
                ? "Live Cloud Database (Supabase)"
                : "Preview Mode (Local Storage)"}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold">
              CSE &amp; CSBS Data Management Console
            </h1>
            <p className="text-xs text-slate-300">
              Add, edit, or delete sections, subjects, notes, old papers, YouTube links,
              timetables, holidays, faculty &amp; labs in seconds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isSupabaseConfigured && (
              <button
                type="button"
                disabled={busy}
                onClick={handleSeedCloud}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold-400 px-3.5 py-2 text-xs font-bold text-navy-950 hover:bg-gold-500 disabled:opacity-50"
              >
                <CloudUpload className="h-4 w-4" />
                {cloudIsEmpty ? "Initialize Cloud DB with Starter Data" : "Sync Starter Data"}
              </button>
            )}
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-navy-600 bg-navy-950/60 px-3.5 py-2 text-xs font-semibold text-white hover:border-gold-400"
            >
              <Download className="h-4 w-4" />
              Backup JSON
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
            >
              <LogOut className="h-4 w-4" />
              Lock
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-navy-700 pt-4">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? "bg-gold-400 text-navy-950 shadow"
                    : "bg-navy-950/60 text-slate-200 hover:bg-navy-700"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* First-Time Cloud DB Setup Banner */}
      {isSupabaseConfigured && cloudIsEmpty && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950">
          <div>
            <p className="font-extrabold">Your Supabase Cloud Database is empty!</p>
            <p className="text-xs text-amber-800">
              Click the button on the right to save the starter CSE &amp; CSBS subjects,
              faculty, labs, holidays, and notices into Supabase first.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSeedCloud}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-gold-400 hover:bg-navy-800 disabled:opacity-50"
          >
            <CloudUpload className="h-4 w-4" />
            Initialize Cloud DB Now
          </button>
        </div>
      )}

      {/* Status Banner */}
      {statusMsg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
            statusMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* TAB 0: STARTUP ANNOUNCEMENT POP-UP */}
      {tab === "popup" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                <BellRing className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-navy-900">
                    Startup Announcement Pop-Up
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      popupForm.enabled
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {popupForm.enabled ? "ON" : "OFF"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Shows every time a visitor opens the portal (closeable with ×).
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleTogglePopupEnabled()}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                popupForm.enabled
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-navy-900 text-gold-400 hover:bg-navy-800"
              }`}
            >
              {popupForm.enabled ? "Turn OFF Popup" : "Turn ON Popup"}
            </button>
          </div>

          {!popupForm.enabled ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
              Startup Pop-Up is currently <strong>OFF</strong> and hidden from visitors.
              Click <strong>Turn ON Popup</strong> above to configure the notice message
              or event poster.
            </div>
          ) : (
            <form onSubmit={handleSavePopup} className="space-y-4 max-w-2xl">
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Pop-Up Content Type
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "message", label: "Message Only" },
                      { id: "image", label: "Image / Poster" },
                      { id: "both", label: "Image + Message" },
                    ] as { id: PopupContentMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setPopupForm({ ...popupForm, contentMode: opt.id })
                      }
                      className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                        popupForm.contentMode === opt.id
                          ? "bg-navy-900 text-gold-400"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {(popupForm.contentMode === "image" ||
                popupForm.contentMode === "both") && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-2.5">
                  <label className="block text-xs font-bold text-navy-900">
                    Event Poster / Notice Image
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={popupForm.imageUrl}
                      onChange={(e) =>
                        setPopupForm({ ...popupForm, imageUrl: e.target.value })
                      }
                      placeholder="Paste image URL or upload file..."
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                    {isSupabaseConfigured && (
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-navy-900 px-3 py-2 text-xs font-bold text-gold-400 hover:bg-navy-800">
                        <Upload className="h-3.5 w-3.5" />
                        Upload Pic
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleFileUpload(f, "popup", (url) =>
                                setPopupForm((prev) => ({
                                  ...prev,
                                  imageUrl: url,
                                }))
                              );
                            }
                          }}
                        />
                      </label>
                    )}
                  </div>
                  {popupForm.imageUrl && (
                    <img
                      src={popupForm.imageUrl}
                      alt="Popup preview"
                      className="max-h-36 rounded-xl border border-slate-200 object-contain bg-navy-950"
                    />
                  )}
                </div>
              )}

              {popupForm.contentMode !== "image" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600">
                        Badge Tag
                      </label>
                      <input
                        type="text"
                        value={popupForm.badgeText}
                        onChange={(e) =>
                          setPopupForm({ ...popupForm, badgeText: e.target.value })
                        }
                        placeholder="Important Notice"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600">
                        Headline Title
                      </label>
                      <input
                        type="text"
                        value={popupForm.title}
                        onChange={(e) =>
                          setPopupForm({ ...popupForm, title: e.target.value })
                        }
                        placeholder="Mid-I Exam Schedule / Hackathon"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600">
                      Message / Notice Details
                    </label>
                    <textarea
                      rows={3}
                      value={popupForm.message}
                      onChange={(e) =>
                        setPopupForm({ ...popupForm, message: e.target.value })
                      }
                      placeholder="Important announcement for all CSE & CSBS students..."
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Button Label (Optional)
                  </label>
                  <input
                    type="text"
                    value={popupForm.actionLabel || ""}
                    onChange={(e) =>
                      setPopupForm({ ...popupForm, actionLabel: e.target.value })
                    }
                    placeholder="e.g. Open Timetable"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Button Link URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={popupForm.actionUrl || ""}
                    onChange={(e) =>
                      setPopupForm({ ...popupForm, actionUrl: e.target.value })
                    }
                    placeholder="/timetable or https://..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 text-xs font-extrabold text-navy-950 hover:bg-gold-500"
                >
                  <Save className="h-4 w-4" />
                  Save Popup Settings
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPopupOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-navy-900 bg-navy-900 px-4 py-2.5 text-xs font-bold text-gold-400 hover:bg-navy-800"
                >
                  <Eye className="h-4 w-4" />
                  Preview Popup
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 1: SUBJECTS & RESOURCES */}
      {tab === "subjects" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Add Resource (Notes / Old Papers / YouTube) */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">
              Add Notes, Old Papers &amp; Digital Links
            </h2>
            <p className="text-xs text-slate-500">
              Resources added here are shared automatically across all sections taking the
              subject.
            </p>
            <form onSubmit={handleAddResource} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600">Subject</label>
                <select
                  value={resSubjectId}
                  onChange={(e) => setResSubjectId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                >
                  {data.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name} (Y{s.year})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600">Category</label>
                  <select
                    value={resCategory}
                    onChange={(e) => {
                      const val = e.target.value as ResourceCategory;
                      setResCategory(val);
                      setResPlatform(
                        val === "note"
                          ? "PDF Notes"
                          : val === "old_paper"
                          ? "End Sem"
                          : "YouTube"
                      );
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="note">Notes</option>
                    <option value="old_paper">Old Question Paper</option>
                    <option value="digital_resource">Digital Resource / YouTube</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Unit / Exam Year
                  </label>
                  <input
                    type="text"
                    value={resUnitOrYear}
                    onChange={(e) => setResUnitOrYear(e.target.value)}
                    placeholder="e.g. Unit 1 or May 2025"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600">Title</label>
                  <input
                    type="text"
                    required
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Unit 4: Dynamic Programming"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Type / Platform
                  </label>
                  <input
                    type="text"
                    value={resPlatform}
                    onChange={(e) => setResPlatform(e.target.value)}
                    placeholder="PDF / Mid-1 / YouTube"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Link URL (Google Drive / YouTube) or Upload PDF
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="url"
                    required
                    value={resUrl}
                    onChange={(e) => setResUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  {isSupabaseConfigured && (
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-200">
                      <Upload className="h-3.5 w-3.5" />
                      PDF
                      <input
                        type="file"
                        accept=".pdf,.ppt,.pptx,.doc,.docx"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleFileUpload(f, "resources", setResUrl);
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-gold-400 hover:bg-navy-800"
              >
                <Plus className="h-4 w-4" />
                Save Resource
              </button>
            </form>

            {/* Recent Resources for Selected Subject */}
            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs font-bold uppercase text-slate-500">
                Existing Resources for Selected Subject
              </p>
              <div className="mt-2 max-h-56 space-y-2 overflow-y-auto">
                {data.resources
                  .filter((r) => r.subjectId === resSubjectId)
                  .map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="font-bold text-navy-900">{r.title}</span>
                        <span className="ml-2 text-slate-500">
                          [{r.category}] • {r.unitOrYear}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const updated = await deleteResource(data, r.id);
                            setData(updated);
                            notify("ok", "Resource deleted.");
                          } catch (err) {
                            notify("err", getErrMsg(err, "Failed to delete resource"));
                          }
                        }}
                        className="text-rose-600 hover:text-rose-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Add / Edit / Manage Subjects */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-navy-900">
                {editingSubjectId
                  ? "Edit Subject Details"
                  : "Add New CSE / CSBS Subject"}
              </h2>
              {editingSubjectId && (
                <button
                  type="button"
                  onClick={resetSubjectForm}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600">Code</label>
                  <input
                    type="text"
                    required
                    value={subCode}
                    onChange={(e) => setSubCode(e.target.value)}
                    placeholder="25PC1CS201"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-600">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    required
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    placeholder="Data Structures & Algorithms"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600">Short</label>
                  <input
                    type="text"
                    value={subShort}
                    onChange={(e) => setSubShort(e.target.value)}
                    placeholder="DSA"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">Year</label>
                  <select
                    value={subYear}
                    onChange={(e) => setSubYear(Number(e.target.value) as 1 | 2 | 3 | 4)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                  >
                    {[1, 2, 3, 4].map((y) => (
                      <option key={y} value={y}>
                        Y{y}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">Sem</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={subSem}
                    onChange={(e) => setSubSem(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">Type</label>
                  <select
                    value={subType}
                    onChange={(e) => setSubType(e.target.value as "Theory" | "Lab")}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                  >
                    <option value="Theory">Theory</option>
                    <option value="Lab">Lab</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">Branch</label>
                  <select
                    value={subProgram}
                    onChange={(e) => setSubProgram(e.target.value as SubjectProgram)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                  >
                    <option value="Common">Both</option>
                    <option value="CSE">CSE</option>
                    <option value="CSBS">CSBS</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600">Credits</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={subCredits}
                    onChange={(e) => setSubCredits(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-bold text-slate-600">
                    Description
                  </label>
                  <input
                    type="text"
                    value={subDesc}
                    onChange={(e) => setSubDesc(e.target.value)}
                    placeholder="Brief syllabus overview..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 text-sm font-bold text-navy-950 hover:bg-gold-500"
              >
                {editingSubjectId ? (
                  <>
                    <Save className="h-4 w-4" />
                    Update Subject
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add Subject
                  </>
                )}
              </button>
            </form>

            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs font-bold uppercase text-slate-500">
                All Subjects ({data.subjects.length}) — Click pencil to edit code/name
              </p>
              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                {data.subjects.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-navy-900">{s.code}</span> —{" "}
                      <span className="font-semibold">{s.name}</span>
                      <span className="ml-2 text-slate-500">
                        (Y{s.year} S{s.semester} • {s.program || "Common"})
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEditSubject(s)}
                        aria-label={`Edit ${s.code}`}
                        className="text-blue-700 hover:text-blue-900"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const updated = await deleteSubject(data, s.id);
                            setData(updated);
                            if (editingSubjectId === s.id) resetSubjectForm();
                            notify("ok", `Deleted ${s.code}`);
                          } catch (err) {
                            notify("err", getErrMsg(err, "Failed to delete subject"));
                          }
                        }}
                        aria-label={`Delete ${s.code}`}
                        className="text-rose-600 hover:text-rose-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TIMETABLE & DYNAMIC SECTIONS */}
      {tab === "timetable" && (
        <div className="space-y-6">
          {/* Dynamic Sections Manager Card */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-navy-900">
                    Manage Sections for Year {ttYear} (Add / Delete)
                  </h2>
                  <p className="text-xs text-slate-600">
                    Customize sections per year (e.g., Year 1 has CSE-A to CSE-E + CSBS;
                    Years 2–4 have CSE-A to CSE-D + CSBS). Changes apply immediately to
                    Timetable &amp; Attendance Calculator.
                  </p>
                </div>
              </div>

              <div className="flex gap-1.5">
                {([1, 2, 3, 4] as const).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setTtYear(y)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      ttYear === y
                        ? "bg-navy-900 text-gold-400 shadow"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    Year {y}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ttYearSections.map((sec) => (
                <div
                  key={sec}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    normalizeSectionName(ttSection) === sec
                      ? "border-navy-900 bg-navy-900 text-gold-400"
                      : "border-slate-300 bg-white text-navy-900"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setTtSection(sec)}
                    className="hover:underline"
                  >
                    {formatSectionLabel(sec)}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDeleteSectionForYear(sec)}
                    title={`Delete ${sec} from Year ${ttYear}`}
                    aria-label={`Delete ${sec}`}
                    className="rounded-full p-0.5 text-rose-500 hover:bg-rose-100 hover:text-rose-700 disabled:opacity-40"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddSectionForYear}
              className="flex flex-wrap items-center gap-2 pt-1"
            >
              <input
                type="text"
                value={newSectionInput}
                onChange={(e) => setNewSectionInput(e.target.value)}
                placeholder={`New section for Year ${ttYear} (e.g. CSE-F, CSBS-B)`}
                className="w-72 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm uppercase"
              />
              <button
                type="submit"
                disabled={busy || !newSectionInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold-400 px-4 py-2 text-xs font-extrabold text-navy-950 hover:bg-gold-500 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Add Section to Year {ttYear}
              </button>
            </form>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-navy-900">Add Timetable Period</h2>
              <form onSubmit={handleAddTimetableSlot} className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Year</label>
                    <select
                      value={ttYear}
                      onChange={(e) => setTtYear(Number(e.target.value) as 1 | 2 | 3 | 4)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                    >
                      {[1, 2, 3, 4].map((y) => (
                        <option key={y} value={y}>
                          Year {y}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Sem</label>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={ttSem}
                      onChange={(e) => setTtSem(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Section</label>
                    <select
                      value={ttSection}
                      onChange={(e) => setTtSection(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm font-semibold"
                    >
                      {ttYearSections.map((sec) => (
                        <option key={sec} value={sec}>
                          {formatSectionLabel(sec)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 mr-1">
                    Quick Section:
                  </span>
                  {ttYearSections.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setTtSection(sec)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        normalizeSectionName(ttSection) === sec
                          ? "bg-navy-900 text-gold-400"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {formatSectionLabel(sec)}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Day</label>
                    <select
                      value={ttDay}
                      onChange={(e) => setTtDay(e.target.value as DayOfWeek)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                    >
                      {DAYS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">
                      Hours (Classes)
                    </label>
                    <select
                      value={ttHours}
                      onChange={(e) => {
                        const h = Number(e.target.value) as 1 | 2 | 3;
                        setTtHours(h);
                        setTtSlotType(h > 1 ? "Lab" : "Theory");
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                    >
                      <option value={1}>1 hr (1 class)</option>
                      <option value={2}>2 hr Lab (2 classes)</option>
                      <option value={3}>3 hr Lab (3 classes)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Type</label>
                    <select
                      value={ttSlotType}
                      onChange={(e) => setTtSlotType(e.target.value as "Theory" | "Lab")}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-2 py-2 text-sm"
                    >
                      <option value="Theory">Theory</option>
                      <option value="Lab">Lab</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Start</label>
                    <input
                      type="text"
                      value={ttStart}
                      onChange={(e) => setTtStart(e.target.value)}
                      placeholder="09:00"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">End</label>
                    <input
                      type="text"
                      value={ttEnd}
                      onChange={(e) => setTtEnd(e.target.value)}
                      placeholder="10:00"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Room</label>
                    <input
                      type="text"
                      value={ttRoom}
                      onChange={(e) => setTtRoom(e.target.value)}
                      placeholder="C-301"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600">Subject</label>
                  <select
                    value={ttSubjectId}
                    onChange={(e) => setTtSubjectId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {data.subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name} (Y{s.year})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600">Faculty</label>
                  <select
                    value={ttFacultyId}
                    onChange={(e) => setTtFacultyId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {data.faculty.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-gold-400 hover:bg-navy-800"
                >
                  <Plus className="h-4 w-4" />
                  Add Timetable Slot
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-navy-900">
                Current Slots — Year {ttYear} {formatSectionLabel(ttSection)} (
                {filteredTimetable.length})
              </h2>
              <div className="max-h-[32rem] space-y-2 overflow-y-auto">
                {filteredTimetable.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    No timetable slots added yet for Year {ttYear}{" "}
                    {formatSectionLabel(ttSection)}.
                  </p>
                ) : (
                  filteredTimetable.map((slot) => {
                    const sub = data.subjects.find((s) => s.id === slot.subjectId);
                    return (
                      <div
                        key={slot.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                      >
                        <div>
                          <span className="rounded bg-navy-900 px-2 py-0.5 font-bold text-gold-400">
                            {slot.day}
                          </span>
                          <span className="ml-2 font-mono font-semibold">
                            {slot.startTime}–{slot.endTime}
                          </span>
                          <span className="ml-2 font-bold text-navy-900">
                            {sub?.code} ({sub?.name})
                          </span>
                          <span className="ml-2 text-slate-500">
                            • {slot.periodHours}hr {slot.slotType} • {slot.roomNo}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const updated = await deleteTimetableSlot(data, slot.id);
                              setData(updated);
                              notify("ok", "Timetable slot removed.");
                            } catch (err) {
                              notify("err", getErrMsg(err, "Failed to delete slot"));
                            }
                          }}
                          className="text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HOLIDAYS & LAST WORKING DAY */}
      {tab === "calendar" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">
              Academic Calendar &amp; Last Working Day
            </h2>
            <form onSubmit={handleSaveCal} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    value={calForm.academicYear}
                    onChange={(e) =>
                      setCalForm({ ...calForm, academicYear: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Semester Type
                  </label>
                  <select
                    value={calForm.semesterType}
                    onChange={(e) =>
                      setCalForm({
                        ...calForm,
                        semesterType: e.target.value as "Odd" | "Even",
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Odd">Odd</option>
                    <option value="Even">Even</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Semester Start Date
                  </label>
                  <input
                    type="date"
                    value={calForm.semesterStartDate}
                    onChange={(e) =>
                      setCalForm({ ...calForm, semesterStartDate: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Last Working Day
                  </label>
                  <input
                    type="date"
                    value={calForm.lastWorkingDay}
                    onChange={(e) =>
                      setCalForm({ ...calForm, lastWorkingDay: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-gold-400 hover:bg-navy-800"
              >
                <Save className="h-4 w-4" />
                Save Calendar Dates
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">
              Manage Holidays ({calForm.holidays.length})
            </h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <input
                type="date"
                value={holDate}
                onChange={(e) => setHolDate(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={holTitle}
                onChange={(e) => setHolTitle(e.target.value)}
                placeholder="Holiday Name"
                className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={holType}
                  onChange={(e) => setHolType(e.target.value as HolidayType)}
                  className="rounded-xl border border-slate-300 px-2 py-2 text-xs"
                >
                  <option value="Public">Public</option>
                  <option value="College">College</option>
                  <option value="Exam">Exam</option>
                  <option value="Break">Break</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddHoliday}
                  className="rounded-xl bg-gold-400 px-3 py-2 text-xs font-bold text-navy-950"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="max-h-80 space-y-2 overflow-y-auto">
              {[...calForm.holidays]
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-navy-900">{h.date}</span>
                      <span className="ml-3 font-semibold">{h.title}</span>
                      <span className="ml-2 text-slate-500">({h.type})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRemoveHoliday(h.id)}
                      className="text-rose-600 hover:text-rose-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FACULTY */}
      {tab === "faculty" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">Add Faculty Member</h2>
            <form onSubmit={handleAddFaculty} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={facName}
                  onChange={(e) => setFacName(e.target.value)}
                  placeholder="Full Name (Dr. / Prof.)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={facDesig}
                  onChange={(e) => setFacDesig(e.target.value)}
                  placeholder="Designation"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={facQual}
                  onChange={(e) => setFacQual(e.target.value)}
                  placeholder="Qualification (e.g. Ph.D., M.Tech)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={facSpec}
                  onChange={(e) => setFacSpec(e.target.value)}
                  placeholder="Specialization"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  value={facExp}
                  onChange={(e) => setFacExp(e.target.value)}
                  placeholder="Exp (yrs)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  value={facEmail}
                  onChange={(e) => setFacEmail(e.target.value)}
                  placeholder="Email"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={facCabin}
                  onChange={(e) => setFacCabin(e.target.value)}
                  placeholder="Cabin No."
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={facPhoto}
                  onChange={(e) => setFacPhoto(e.target.value)}
                  placeholder="Photo URL or upload"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                {isSupabaseConfigured && (
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold">
                    <Upload className="h-3.5 w-3.5" />
                    Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFileUpload(f, "faculty", setFacPhoto);
                      }}
                    />
                  </label>
                )}
              </div>

              <textarea
                rows={2}
                value={facBio}
                onChange={(e) => setFacBio(e.target.value)}
                placeholder="Complete biography..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={facEdu}
                onChange={(e) => setFacEdu(e.target.value)}
                placeholder="Education degrees (one per line)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={facDealingStr}
                onChange={(e) => setFacDealingStr(e.target.value)}
                placeholder="Dealing classes (one per line): 25PC1CS201 | DSA | 2 | CSE-A"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
              />

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-gold-400"
              >
                <Plus className="h-4 w-4" />
                Add Faculty
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">
              Existing Faculty ({data.faculty.length})
            </h2>
            <div className="max-h-[34rem] space-y-2 overflow-y-auto">
              {data.faculty.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={f.photoUrl}
                      alt={f.name}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-bold text-navy-900">{f.name}</p>
                      <p className="text-slate-500">
                        {f.designation} • {f.cabinNo}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const updated = await deleteFaculty(data, f.id);
                        setData(updated);
                        notify("ok", `Removed ${f.name}`);
                      } catch (err) {
                        notify("err", getErrMsg(err, "Failed to remove faculty"));
                      }
                    }}
                    className="text-rose-600 hover:text-rose-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: LABS & EQUIPMENT */}
      {tab === "labs" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">Add New Laboratory</h2>
            <form onSubmit={handleAddLab} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={labName}
                  onChange={(e) => setLabName(e.target.value)}
                  placeholder="Lab Name"
                  className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={labRoom}
                  onChange={(e) => setLabRoom(e.target.value)}
                  placeholder="Room (C-204)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  value={labSubCode}
                  onChange={(e) => setLabSubCode(e.target.value)}
                  placeholder="Sub Code"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={labSubName}
                  onChange={(e) => setLabSubName(e.target.value)}
                  placeholder="Subject Name"
                  className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <select
                value={labIncharge}
                onChange={(e) => setLabIncharge(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {data.faculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    In-charge: {f.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={labTools}
                onChange={(e) => setLabTools(e.target.value)}
                placeholder="Software Tools (comma-separated: Docker, PyTorch, VS Code)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={labDesc}
                onChange={(e) => setLabDesc(e.target.value)}
                placeholder="Lab overview..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-gold-400"
              >
                <Plus className="h-4 w-4" />
                Add Lab
              </button>
            </form>

            <div className="border-t border-slate-200 pt-4 space-y-2">
              <p className="text-xs font-bold uppercase text-slate-500">
                Existing Labs ({data.labs.length})
              </p>
              {data.labs.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-navy-900">{l.roomNo}</span> —{" "}
                    <span className="font-semibold">{l.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const updated = await deleteLab(data, l.id);
                        setData(updated);
                        notify("ok", `Deleted ${l.name}`);
                      } catch (err) {
                        notify("err", getErrMsg(err, "Failed to delete lab"));
                      }
                    }}
                    className="text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">
              Add Equipment to Lab
            </h2>
            <form onSubmit={handleAddEquipment} className="space-y-3">
              <select
                value={eqTargetLabId}
                onChange={(e) => setEqTargetLabId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              >
                {data.labs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.roomNo} — {l.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={eqName}
                  onChange={(e) => setEqName(e.target.value)}
                  placeholder="Equipment Name"
                  className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  value={eqQty}
                  onChange={(e) => setEqQty(e.target.value)}
                  placeholder="Qty"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                value={eqSpecs}
                onChange={(e) => setEqSpecs(e.target.value)}
                placeholder="Model / Specs (e.g. RTX 4080, 64GB RAM)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={eqPurpose}
                onChange={(e) => setEqPurpose(e.target.value)}
                placeholder="Purpose / Experiments"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 text-sm font-bold text-navy-950"
              >
                <Plus className="h-4 w-4" />
                Add Equipment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 6: NOTICES & BACKUP */}
      {tab === "notices" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">Publish Notice</h2>
            <form onSubmit={handleAddNotice} className="space-y-3">
              <input
                type="text"
                required
                value={notTitle}
                onChange={(e) => setNotTitle(e.target.value)}
                placeholder="Notice Title"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <select
                  value={notCategory}
                  onChange={(e) => setNotCategory(e.target.value as NoticeCategory)}
                  className="rounded-xl border border-slate-300 px-2 py-2 text-sm"
                >
                  <option value="General">General</option>
                  <option value="Exam">Exam</option>
                  <option value="CSBS">CSBS</option>
                  <option value="Event">Event</option>
                  <option value="Holiday">Holiday</option>
                </select>
                <input
                  type="date"
                  value={notDate}
                  onChange={(e) => setNotDate(e.target.value)}
                  className="rounded-xl border border-slate-300 px-2 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={notPinned}
                    onChange={(e) => setNotPinned(e.target.checked)}
                  />
                  Pin to Top
                </label>
              </div>
              <textarea
                rows={3}
                required
                value={notDesc}
                onChange={(e) => setNotDesc(e.target.value)}
                placeholder="Notice details..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="url"
                value={notUrl}
                onChange={(e) => setNotUrl(e.target.value)}
                placeholder="Optional Attachment URL"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-gold-400"
              >
                <Plus className="h-4 w-4" />
                Publish Notice
              </button>
            </form>

            <div className="border-t border-slate-200 pt-4 space-y-2">
              {data.notices.map((n) => (
                <div
                  key={n.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-navy-900">
                    [{n.category}] {n.title}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const updated = await deleteNotice(data, n.id);
                        setData(updated);
                        notify("ok", "Notice deleted.");
                      } catch (err) {
                        notify("err", getErrMsg(err, "Failed to delete notice"));
                      }
                    }}
                    className="text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">
              Data Backup, Restore &amp; Reset
            </h2>
            <p className="text-sm text-slate-600">
              Download your entire department database as JSON anytime, or restore from a
              saved backup file.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-gold-400"
              >
                <Download className="h-4 w-4" />
                Export All Data (.json)
              </button>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-bold text-navy-900 hover:bg-slate-100">
                <Upload className="h-4 w-4" />
                Import JSON Backup
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleImportJson}
                />
              </label>

              {!isSupabaseConfigured && (
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Demo Data
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: BOTTOM QUICK LINKS */}
      {tab === "links" && (
        <form
          onSubmit={handleSaveQuickLinks}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-navy-900">
                Bottom Home Page Links (Google Forms &amp; External Links)
              </h2>
              <p className="text-xs text-slate-500">
                Change the display name, short description, or URL for the links shown
                below the Notice Board on the Home Page.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setQuickLinksForm([
                  ...quickLinksForm,
                  {
                    id: `qlink-${Date.now()}`,
                    title: "New Portal Link",
                    description: "Short description shown on the card",
                    url: "https://docs.google.com/forms/",
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Link
            </button>
          </div>

          <div className="space-y-4">
            {quickLinksForm.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-gold-400">
                    Link #{idx + 1}
                  </span>
                  {quickLinksForm.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setQuickLinksForm(
                          quickLinksForm.filter((q) => q.id !== item.id)
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-600">
                      Display Name (shown on website)
                    </label>
                    <input
                      type="text"
                      required
                      value={item.title}
                      onChange={(e) =>
                        setQuickLinksForm(
                          quickLinksForm.map((q) =>
                            q.id === item.id ? { ...q, title: e.target.value } : q
                          )
                        )
                      }
                      placeholder="e.g. Submit Notes & Question Papers"
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">
                      Link URL (Google Form or any website URL)
                    </label>
                    <input
                      type="url"
                      required
                      value={item.url}
                      onChange={(e) =>
                        setQuickLinksForm(
                          quickLinksForm.map((q) =>
                            q.id === item.id ? { ...q, url: e.target.value } : q
                          )
                        )
                      }
                      placeholder="https://docs.google.com/forms/..."
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Short Description (optional)
                  </label>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) =>
                      setQuickLinksForm(
                        quickLinksForm.map((q) =>
                          q.id === item.id ? { ...q, description: e.target.value } : q
                        )
                      )
                    }
                    placeholder="Brief explanation under the link name..."
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-gold-400 hover:bg-navy-800"
          >
            <Save className="h-4 w-4" />
            Save Bottom Links
          </button>
        </form>
      )}

      {/* TAB 7: DEPT & HOD */}
      {tab === "dept" && (
        <form
          onSubmit={handleSaveDept}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-extrabold text-navy-900">
            CSE &amp; CSBS Intro + HOD Spotlight Settings
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-600">College Name</label>
              <input
                type="text"
                value={deptForm.collegeName}
                onChange={(e) => setDeptForm({ ...deptForm, collegeName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600">
                Department Name
              </label>
              <input
                type="text"
                value={deptForm.departmentName}
                onChange={(e) =>
                  setDeptForm({ ...deptForm, departmentName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600">
              CSE Department Introduction
            </label>
            <textarea
              rows={3}
              value={deptForm.cseIntro}
              onChange={(e) => setDeptForm({ ...deptForm, cseIntro: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600">
              CSBS Specialization Intro
            </label>
            <textarea
              rows={3}
              value={deptForm.csbsIntro}
              onChange={(e) => setDeptForm({ ...deptForm, csbsIntro: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3 border-t border-slate-200 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-600">HOD Name</label>
              <input
                type="text"
                value={deptForm.hodName}
                onChange={(e) => setDeptForm({ ...deptForm, hodName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600">
                HOD Designation
              </label>
              <input
                type="text"
                value={deptForm.hodDesignation}
                onChange={(e) =>
                  setDeptForm({ ...deptForm, hodDesignation: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600">
                HOD Experience
              </label>
              <input
                type="text"
                value={deptForm.hodExperience}
                onChange={(e) =>
                  setDeptForm({ ...deptForm, hodExperience: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-600">
                HOD Qualification
              </label>
              <input
                type="text"
                value={deptForm.hodQualification}
                onChange={(e) =>
                  setDeptForm({ ...deptForm, hodQualification: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600">
                HOD Photo URL
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={deptForm.hodPhotoUrl}
                  onChange={(e) =>
                    setDeptForm({ ...deptForm, hodPhotoUrl: e.target.value })
                  }
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                {isSupabaseConfigured && (
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold">
                    <Upload className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          void handleFileUpload(f, "hod", (url) =>
                            setDeptForm({ ...deptForm, hodPhotoUrl: url })
                          );
                        }
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-600">
                Department Contact Email
              </label>
              <input
                type="email"
                value={deptForm.contactEmail}
                onChange={(e) =>
                  setDeptForm({ ...deptForm, contactEmail: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600">
                Block / Wing Location
              </label>
              <input
                type="text"
                value={deptForm.blockLocation}
                onChange={(e) =>
                  setDeptForm({ ...deptForm, blockLocation: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600">HOD Message</label>
            <textarea
              rows={3}
              value={deptForm.hodMessage}
              onChange={(e) => setDeptForm({ ...deptForm, hodMessage: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-gold-400"
          >
            <Save className="h-4 w-4" />
            Save Department &amp; HOD Info
          </button>
        </form>
      )}
    </div>
  );
}
