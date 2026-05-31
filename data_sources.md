# Data Sources

## Clinical Data Documentation

This document describes the sources used for all
clinical data in the BRAHMO Composition Agent assessment.

---

## Candidate Nodes — Source

All 27 candidate nodes were provided directly by
Astroum AI in the assessment setup guide document:

> "ASSESSMENT_04_SETUP_GUIDE.md"
> Provided by: dinesh@astroum.ai
> Folder: ASSESSMENT_04_Token_Budget_Compression

No external clinical data was sourced independently.
All nodes including drug interactions, protocols,
patient profiles, and hospital policies were
pre-defined in the assessment seed data.

---

## Specific Data Points

| Data | Source |
|------|--------|
| Warfarin-NSAID interaction rule | Provided in assessment seed data |
| DVT prophylaxis protocol | Provided in assessment seed data |
| Patient Rajan medication profile | Provided in assessment seed data |
| Patient Padma fasting protocol | Provided in assessment seed data |
| Sepsis Bundle v3 protocol | Provided in assessment seed data |
| Fall risk assessment protocol | Provided in assessment seed data |
| Antibiotic stewardship rule | Provided in assessment seed data |
| Blood transfusion protocol | Provided in assessment seed data |
| TKR physiotherapy protocol | Provided in assessment seed data |
| Pain escalation ladder | Provided in assessment seed data |

---

## Clinical Accuracy Note

All clinical rules in this assessment are based on
commonly accepted medical protocols:

- Warfarin + NSAID interaction — documented in
  standard pharmacology references
- DVT prophylaxis after ortho surgery — standard
  surgical protocol
- Sepsis bundle — based on Surviving Sepsis Campaign
  international guidelines
- Fall risk Morse Scale — standard nursing assessment tool

---

## Dummy Data Disclaimer

All patient data (Mr. Rajan, Mrs. Padma) and
hospital data (Supra Multi-Specialty Hospital)
are fictional and created solely for this assessment.
No real patient data was used.

---

## Database

- Platform: Supabase (PostgreSQL)
- Data loaded via SQL seed script provided in
  assessment setup guide
- 27 candidate nodes
- 2 users
- 2 patients
- 1 organization