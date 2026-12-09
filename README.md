# CSE & CSBS Combined Department Portal — VNR VJIET

A responsive Desktop & Mobile web portal for the **Department of Computer Science & Engineering (CSE & CSBS)** built with **Next.js (App Router)**, **Tailwind CSS**, and **Supabase**.

## Major Features
- **CSE & CSBS Intro + HOD Spotlight**: Deep Navy & Gold academic theme with VNR VJIET HOD Spotlight (`Dr. Vadlana Baby`), Department Notice Board, and customizable Bottom Quick Links.
- **Dynamic Year-wise Sections (`/admin` -> Timetable & Sections)**: Defaults to `CSE-A`..`CSE-E` + `CSBS` for Year 1 and `CSE-A`..`CSE-D` + `CSBS` for Years 2–4, with one-click **Add / Delete Section** per year in Admin.
- **Faculty Directory (`/faculty`)**: Faculty cards with photos, dealing subjects, classes handled, and click-to-open complete educational biographies.
- **Smart Attendance Calculator (`/attendance`)**: Uses Attended/Conducted classes + Year, Semester & Section, synced with the weekly timetable (`1hr = 1 class`, `2hr lab = 2`, `3hr lab = 3`) and department holiday calendar (`1st & 3rd Saturdays working`, Last Working Day) to calculate safe bunks for **75%** and **65%**.
- **Timetable & Subject Study Hub (`/timetable`, `/subjects/[id]`)**: Interactive Year & Section weekly schedule + always-accessible semester Subject Cards linking to **Notes**, **Old Question Papers**, and **Digital Resources (YouTube / NPTEL)** shared uniformly across sections.
- **Labs & Equipment Directory (`/labs`)**: Department labs with room numbers, subject details, software stacks, and full hardware inventory tables.
- **Protected Admin Panel (`/admin`)**: Form-based management (including Subject edit/add/delete, Section add/delete, Bottom Links editor, file/PDF uploads via Supabase Storage `cse-csbs-media`, and JSON backup export/import).

See [`DEPLOY_ONLINE.md`](./DEPLOY_ONLINE.md) for 100% online deployment instructions via GitHub, Supabase, and Vercel.
