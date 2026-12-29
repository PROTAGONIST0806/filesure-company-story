# Data handling decisions

## Integrity and selection

1. Preserve the original downloaded JSON byte-for-byte. Raw records remain accessible, even if invalid, duplicate or superseded. An internal source index is zero-based in the original array; it never changes when reporting years are sorted.
2. Zod validates root and individual fields. The root must be an object with an array named filings; an invalid root or invalid JSON syntax is fatal. A missing company name is displayed as unavailable. Invalid individual records do not invalidate good records.
3. Filing date and reporting FY are separate fields. Strict Gregorian date validation accepts ISO and DD/MM/YYYY (day first by source convention); invalid dates are null. FY must be consecutive, and is never inferred from date. Null FY is normal for incorporation and corporate events.
4. Monetary normalization is raw value × multiplier (1, 100,000 or 10,000,000). Input must be a finite JSON number, not a numeric string. A decimal exponent shift performs the power-of-ten scaling; it does not round reported decimal places. Unsafe magnitudes are rejected. An unknown unit makes both reported amounts unavailable. One invalid amount does not invalidate the other.
5. Deduplicate same-ID records only when canonical normalized content (including other source fields) is equivalent. Retain one deterministic first representative. Dates, FY labels, case/whitespace of forms/IDs, unit spelling case and equivalent INR amounts can normalize for comparison. Other fields are preserved and compared; differences with the same ID are identity conflicts. Different IDs are not assumed to be duplicates.
6. Select the only distinct eligible account, or one explicitly revised account with a valid filing date strictly later than all others in the same FY. Recognized note markers are documented in README. Do not choose merely by newest date. Conflicting identity, multiple revisions, ambiguous/missing dates or an invalid competing account block selection. A missing amount in the selected revision does not fall back to superseded figures.
7. A reported FY means an accounts record was selected, even if some or all amounts are unavailable. Missing means no identifiable accounts in the supplied dataset; conflict and unusable distinguish known accounts records that cannot be selected. No claim is made about MCA filing compliance.
8. Non-chronological raw filing order is recorded as a data-shape issue; the engine does not change order. Financial rows are sorted by FY. The derived corporate timeline sorts valid filing dates independently of financial reporting years.

## Financial calculations

All financial values are normalized INR, not display units. Ratios are not rounded inside the engine; display formatting occurs later.

- Revenue = selected accounts revenue × multiplier.
- Reported profit = selected accounts profit × multiplier. It is not labelled PAT, PBT or net profit.
- Revenue YoY = (current revenue − preceding FY revenue) / preceding FY revenue × 100.
- Reported profit YoY = same formula for reported profit where prior profit is positive and current profit is nonnegative. If prior profit is zero or negative, or a loss transition occurs, value is null and a descriptive reason is supplied. A positive-to-zero profit is a valid −100%.
- Reported profit margin = reported profit / revenue × 100 for positive revenue only.
- Null is not zero. Actual zero results remain zero. Zero denominators mean undefined. Negative revenue is retained and flagged, and revenue ratios involving negative revenue are withheld.
- No YoY growth over a missing or unusable year. The previous year must be immediately adjacent.

## Warnings: no automatic corrections

- Revenue extreme change: adjacent positive revenues with ratio at least configurable factor (default 10) or at most the reciprocal (0.1 by default). Ratio cannot be judged for zero/negative/missing values.
- Candidate unit anomaly: extreme revenue change into and out of an intermediate FY in opposite directions, with the maximum spread across the three reported profit margins at most 2 percentage points by default. This can flag a real business fluctuation; it does not identify the correct unit. The candidate row's amounts/margin and affected YoYs carry the warning. Adjacent growth warnings do not imply the later year's own margin is unreliable.
- Loan chronology: any repayment filing dated earlier than a registration with the same normalized lender and positive INR amount. This is possible related-record evidence only; they may be different loans. No outstanding debt calculation.
- Mixed supported units and normalized date formats are informational notices; unsorted input, duplicates, revisions, and observed gaps are confirmed processing findings. Anomaly warnings are explicitly suspected.

## Original source audit

| Source evidence | Decision |
| --- | --- |
| S1081 at indexes 6 and 7; dates 29/10/2019 and 2019-10-29; same FY and amounts | Keep both raw records; count index 6 once. |
| S1166 at index 12 (402.9 L revenue, 31.5 L reported profit); S1171 at index 13 (412.9 L, 29.8 L; note Revised, later date) | Select S1171; keep S1166 as superseded. |
| No identifiable accounts FY 2020-21, between FY 2019-20 and 2021-22 | Represent a gap. No interpolation or compliance conclusion. |
| S1190 repayment on 2019-06-30; S1102 registration on 2020-01-20; same lender and INR 12,000,000 | Flag uncertain relationship; keep both events. |
| S1204 FY 2022-23 revenue 6.38 crores; S1239 FY 2023-24 8.91 lakhs; S1266 FY 2024-25 1124.6 lakhs | Retain all values exactly as reported and flag both extreme changes and the candidate FY 2023-24 unit anomaly. |
| S1239 (index 17) and S1266 (index 18) | INR 891,000 and 112,460,000. (112,460,000 − 891,000) / 891,000 × 100 = 12,521.77328844%, displayed 12,521.77%. |

For a complete audit, open reports/processed-results.json. The raw file hash is documented in README. The thresholds are configuration, not rules from FileSure or accounting standards.

## Final application decisions

- The story and timeline are deterministic presentation helpers built on the unchanged verified engine. A reported loss is described as such; no causal explanation is invented. Initial capital is distinct from current capital, and latest reported shareholder count is not presented as verified current ownership.
- Calendar filing dates organize events, including accounts with separate reporting FY labels. Duplicate/superseded records are omitted as standalone events, but remain in the source list and evidence panel. Records lacking valid filing dates remain accessible in the source list.
- Charts use actual normalized reported values. Missing points remain gaps, anomalous figures have amber markers, and growth warnings are shown separately. Display units and rounding are presentation-only; the evidence dialog exposes actual operands and the unrounded calculation value.
- The UI uses the latest selected accounts even if values are unavailable. It does not fall back to prior amounts for an incomplete latest filing; later unresolved years are separately disclosed.
- Uploads are limited to 10 MiB. JSON parsing and the original engine run in a Web Worker. Lists are paginated and chart windows show 12 FYs. Invalid uploads retain the last valid view; a valid empty dataset is not treated as an error.
- There is no verified current company status, tax definition, effective date for every event, loan identity or cause of a financial fluctuation in the supplied schema. Do not invent these.

See README for deployment and testing instructions. No external AI or backend is used.
