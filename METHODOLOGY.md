# ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
## Methodology, Neutrality & Public Data Governance Charter

**Launch Scope:** Gujarat State (Phase 1) · **Architecture Vintage:** Delimitation 2008 & Gazette Oct 2025  
**Data Policy:** Strictly Source-Backed · Equal Treatment · Presumption of Innocence · Privacy by Design

---

### 1. Purpose & Guiding Mission
ChuneChehre is an independent, non-partisan public-information civic platform. Its sole objective is to empower citizens of Gujarat with complete, verifiable, dated, and neutral information regarding their elected representatives at every tier of government.

The platform is designed to provide equal public accountability across all political parties (ruling, opposition, independents, and former office-holders). It does not endorse, rank, score, or editorially characterize any representative.

---

### 2. The Core Non-Negotiable Principles

#### Principle 1: Source-Backed (No Source, No Publication)
Every single data point—from declared movable assets and election margins to committee appointments and legal status—must be linked to an explicit source URL, source type, and last retrieval date. Facts lacking a verifiable primary or official source are strictly barred from publication.

#### Principle 2: Equal Treatment & Neutral Architecture
- Every representative—regardless of whether they belong to the ruling party, opposition, or are independent—is rendered using an **identical layout, field ordering, and template**.
- The default ordering across directories and search results is strictly **alphabetical** or randomized. Ordering by popularity, party, or editorial preference is technically impossible in the codebase.
- Editorial adjectives (e.g., "corrupt", "scam", "hero", "messiah") are prohibited and filtered at the data ingestion and validation level.

#### Principle 3: Presumption of Innocence & Legal Taxonomy
The platform never labels any legal matter as a "scam" or "crime" prior to judicial findings. All legal matters follow an immutable, legally certified taxonomy:
$$\text{Allegation} \longrightarrow \text{FIR} \longrightarrow \text{Chargesheet} \longrightarrow \text{Trial} \longrightarrow \begin{cases} \text{Convicted} \\ \text{Acquitted} \\ \text{Discharged} \\ \text{Quashed} \\ \text{Closed} \end{cases}$$
- Current judicial status is displayed prominently.
- Acquittals, quashings, and closures are given equal or higher visual prominence than pending matters.
- All legal entries mandate **independent two-person editorial approval** before entering production.

#### Principle 4: Balanced Record (Cases & Achievements)
Each politician's dossier contains two sections of equal visual weight:
1. **Cases & Controversies**: Court and statutory disclosures.
2. **Work & Achievements**: Concrete public policy outcomes, audited legislative questions/attendance, and sanctioned public works. Every achievement requires a verified official record, court order, legislative transcript, or credible media citation.

#### Principle 5: Public-Role Data Only (DPDP Act Compliance)
The platform strictly excludes private personal data. It does not collect, index, or display:
- Home addresses or residential locations
- Personal mobile numbers or personal email addresses
- Aadhaar numbers or PAN cards (statutorily masked in public affidavits)
- Details of family members, especially minors
- Health, medical, or biometric records
- Leaked, hacked, or non-public data

#### Principle 6: Honest Gaps
Where official machine-readable data is unavailable (such as Tier 4 Gram Panchayat records or newly upgraded municipal corporations where elections are pending), the site explicitly displays **"Data not yet available"** alongside an official coverage badge. It never guesses, fabricates, or leaves deceptive blank spaces.

---

### 3. Source Hierarchy & Taxonomy

| Source Type | Category | Accepted Examples | Confidence Level |
|---|---|---|---|
| **Official Statutory** | Primary | Election Commission of India (ECI), Chief Electoral Officer Gujarat, State Election Commission (SEC) | Official record |
| **Legislative Records** | Primary | Gujarat Legislative Assembly (GLA), Sansad.in, Lok Sabha/Rajya Sabha Secretariats | Official record |
| **Judicial Records** | Primary | eCourts NJDG, Gujarat High Court, Supreme Court of India certified orders | Court record |
| **Government Gazette** | Primary | Gujarat Government Gazette Extraordinary notifications (Revenue Dept) | Official record |
| **Public Disclosure** | Secondary | ECI Form 26 statutory affidavits (affidavitarchive.nic.in) | Official record |
| **Civic Repositories** | Structured | TCPD LokDhaba (Ashoka University) - cited and attributed | Credible record |
| **Credible Media** | Secondary | Verified reporting from national/state news agencies (used solely for allegation-stage context) | Credible media |

---

### 4. Representation Ladder & Gujarat Administrative Reality

Gujarat's administrative divisions as of late 2025/2026:
- **Districts (34):** Includes the newly constituted **Vav-Tharad** 34th district (notified 24 September 2025; effective 2 October 2025) bifurcated from Banaskantha.
- **Vidhan Sabha Seats (182):** 13 SC reserved, 27 ST reserved, 142 General under the 2008 Delimitation Order.
- **Lok Sabha Seats (26):** 2 SC reserved, 4 ST reserved, 20 General.
- **Rajya Sabha Seats (11):** Indirectly elected by Gujarat MLAs.
- **Municipal Corporations (17):** 8 original + 9 newly upgraded urban local bodies.

---

### 5. Corrections & Right of Reply Procedure

1. **Submission Channels:** Every profile page and data card includes a public *"Report an error / Submit a source"* button.
2. **Right of Reply for Elected Representatives:** Any elected representative or their designated official office may submit a rebuttal, clarification, or evidence document. Verified responses are published directly alongside the relevant record with a *"Representative Response"* badge.
3. **Turnaround SLA:**
   - Factual errors with official citations are acknowledged within **72 hours** and corrected upon editorial verification.
   - All alterations are recorded in the public, immutable **Change Log**.
4. **Non-Removal of Unfavourable Truths:** Unfavourable information will **never** be removed if it is accurate, source-backed, and relevant to the representative's public role.

---

### 6. Technical & Data Governance Verification

Automated compliance is verified on every build:
- Automated tests enforce zero tracking cookies, zero third-party analytics calls, and zero external script exfiltration.
- Ingestion pipelines run strict regex checks blocking accidental ingestion of Aadhaar, PAN, or private contact details.
- Dual-reviewer cryptographic UUID checks gate all judicial docket insertions.
