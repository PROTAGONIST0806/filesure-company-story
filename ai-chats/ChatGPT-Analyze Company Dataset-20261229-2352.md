# Analyze Company Dataset

**User:** Anonymous  
**Created:** 12/29/2026 20:13:08  
**Updated:** 12/29/2026 23:48:56  
**Exported:** 12/29/2026 23:52:32  
**Link:** [https://chatgpt.com/c/6b33c6fc-0b1c-83ec-aedd-03618f999008](https://chatgpt.com/c/6b33c6fc-0b1c-83ec-aedd-03618f999008)  

## Prompt:
29/12/2026, 20:13:09

I'm working on a technical assessment for FileSure, where I need to build a company search page using a dataset of around 600 fictional Indian companies.

Here's the dataset: [https://careers.filesure.in/public/data/companies.csv](https://careers.filesure.in/public/data/companies.csv)

The main goal is to help users find the right company even if they misspell its name, remember only part of it, search using its former name or enter its company identification number. The page should also help users distinguish similar companies, filter results by state and status, and guide them when no results are found.

Since the intended users are CAs, lawyers and business owners, I want the application to feel like a professional product rather than a basic search demo.

Before jumping into coding, I'd like to understand the dataset and the problem properly.

Go through the CSV and explain what fields are available, how the data is structured, and whether there are any missing values, duplicates or inconsistencies. Look for actual examples of similar company names and former names that could make searching difficult.

Based on your findings, explain the main challenges we need to solve, the edge cases we should consider, and how we can measure whether our search is working correctly.

We have approximately three hours to complete and deploy the project, so keep practicality in mind. Don't start coding or finalize the technology stack yet. I want to review the findings and discuss the approach before we move forward.

If you cannot access the CSV, let me know instead of making assumptions about its contents.

## Response:
29/12/2026, 20:13:13 · gpt-6-2

> **Searching the web**
>
> 
>
> **Downloading and previewing companies CSV**
>
>
> **Downloading and previewing companies CSV**
>
> 
>
> Worked for 7s

# FileSure - Dataset analysis and search problem understanding

## 1\. Dataset accessibility

I attempted to access the [careers.filesure.in](https://careers.filesure.in/public/data/companies.csv?utm_source=chatgpt.com), but the CSV was not accessible through the web retrieval tool.

I would need you to download and upload the CSV directly here to verify\:

- Actual column names and data types.
- Total number of companies.
- Missing values and duplicate records.
- Naming and formatting inconsistencies.
- Actual examples of similar company names.
- Former names and their relationship to current company names.
- Distribution of companies by state and status.

I won't fabricate dataset statistics or company names and present them as findings.

However, based on your assessment requirements, we can establish the following preliminary understanding of the problem before examining the actual data.

## 2\. Understanding the core problem

FileSure is not simply asking us to build a search bar that filters a list of companies. The actual problem is **company discovery and accurate entity identification**\.

A CA, lawyer or business owner may not know the exact registered name of a company. Even after finding a matching company, they need to ensure it is the correct legal entity.

The application needs to answer three questions\:

- **Discovery\:** Can I find a company without knowing its exact name?
- **Identification\:** How do I distinguish between similar companies?
- **Recovery\:** What can I do if my search returns no results?

For a professional product, accuracy is just as important as search flexibility.

## 3\. Dataset analysis checklist

Once you upload the CSV, we should investigate the following. These are planned checks, not verified findings.

| Data characteristic | What we need to investigate |
|--------|--------|
| Dataset size | Total records and unique companies |
| Company name | Naming patterns, length and special characters |
| CIN | Uniqueness, missing values and format validity |
| Former names | Availability, storage format and overlapping names |
| State | Spelling and formatting consistency |
| Status | Unique categories and inconsistencies |
| Missing values | Empty fields, nulls and placeholders |
| Duplicates | Identical records and repeated identifiers |
| Similar companies | Names differing by only one or two words |
| Whitespace | Leading, trailing and repeated spaces |

One important distinction is that two companies having similar names does not necessarily indicate duplicate data. They may be entirely different legal entities.

## 4\. Main search challenges

The following examples are illustrative, not records extracted from the CSV.

**A. Typographical errors**

Search query

`Tata Tecnologies`

Expected match

Tata Technologies Limited

The search should tolerate missing, extra, swapped or incorrect characters.

---

**B. Partial company names**

Search query

`Green Energy`

Possible matches

Bharat Green Energy Limited

Green Energy Solutions Private Limited

Users should not need to remember the entire registered name.

---

**C. Former company names**

Search query

`Sunrise Technologies`

Expected result

Nova Digital Solutions Private Limited

Formerly known as Sunrise Technologies Private Limited

The result should explain why a company with a different current name appeared.

---

**D. Company Identification Number (CIN)**

Illustrative search query

`U72900TN2020PTC123456`

A valid exact CIN match should receive the highest priority. We should avoid silently treating a mistyped CIN as a confirmed match for another legal entity.

---

**E. Similar company names**

- Apex Technologies Private Limited
- Apex Technology Solutions Private Limited
- Apex Technologies India Limited

Users need additional identifying information, such as CIN, state and status, to select the correct company.

---

**F. Naming variations**

`ABC Pvt Ltd`

`ABC PRIVATE LIMITED`

`abc private limited`

These variations should be recognized during searching while preserving the original registered name in the results.

## 5\. Search relevance and ranking

Finding matching companies is only half the problem. We also need to display them in a meaningful order.

A preliminary ranking strategy would be\:

Highest relevance

Lowest relevance · Illustrative priorities, not calculated scores

This is a proposed starting point, not a finalized ranking algorithm. We should adjust it after examining real naming patterns in the dataset.

For example, an exact former-name match may be more useful than a weak partial match against a current company name.

## 6\. How the product should feel

Since the intended audience includes legal and financial professionals, the design should prioritize trust, clarity and efficiency rather than decorative animations.

Here is a conceptual preview of how a result could be presented.

# Company Search

Find companies by name, former name or CIN.

Sunrise Technologies

All states

All statuses

---

2 companies found

**Sunrise Technologies Private Limited**

(Active)

CIN

U72900TN2020PTC123456

Tamil Nadu

**Nova Digital Solutions Private Limited**

(Active)

Matched former name

Sunrise Technologies Private Limited

CIN

U72200KA2018PTC654321

Karnataka

Conceptual UI preview using fictional sample records.

The important product feature here is **search explainability**\. A user should understand why a particular result appeared, especially when it matches a former name.

We should also avoid automatically hiding inactive companies. Legal professionals may specifically be searching for them.

## 7\. Edge cases to consider

| Edge case | Expected behaviour |
|--------|--------|
| Empty search | Show an appropriate initial state |
| Only spaces | Treat as an empty query |
| Uppercase/lowercase | Return equivalent results |
| Extra spaces | Normalize before searching |
| One-character query | Avoid excessive fuzzy matches |
| Incorrect spelling | Return relevant close matches |
| Reversed word order | Find relevant token-based matches |
| Pvt. Ltd. vs Private Limited | Recognize common variations |
| Missing former name | Search without errors |
| Multiple former names | Search across all available aliases |
| Same company name | Display distinguishing identifiers |
| Repeated CIN | Flag during dataset validation |
| Lowercase CIN | Recognize the identifier |
| Incorrect CIN | Avoid misleading identity matches |
| State and status selected | Apply both filters together |
| Filters exclude all matches | Offer to clear filters |
| Completely unrelated query | Show a useful no-results state |
| Special characters | Handle safely without crashing |

### No-results experience

Instead of displaying just "No results found", we should help the user recover.

## No companies found

We couldn't find a company matching “Sunrize Industrial”.

**Try the following\:**

Check the spelling of the company name.

Search using fewer words.

Try the former company name or CIN.

Remove state or status filters.

Ideally, we distinguish between no matching companies in the dataset and no matching companies under the selected filters.

## 8\. How to measure search quality

A visually impressive search page is not necessarily a good search page. We need measurable criteria to demonstrate that the search works.

### Proposed test dataset

Once we inspect the CSV, we can create approximately 50 test queries using actual company records.

### Search test distribution

Proposed 50 test cases

### Success metrics

| Metric | Meaning | Proposed target |
|--------|--------|--------|
| Exact CIN accuracy | Correct company ranked first | 100% |
| Exact name accuracy | Intended company ranked first for unambiguous names | 100% |
| Former name retrieval | Intended company appears in results | 100% |
| Top-5 accuracy | Intended company appears in first five results for typo tests | ≥ 90% |
| Filter accuracy | Results satisfy selected filters | 100% |
| Search latency | Time taken to compute results after input | Under 100 ms |
| False positives | Unrelated results returned | As low as possible |
| Error handling | Invalid inputs handled gracefully | 100% |

These are proposed acceptance targets, not measured results.

For a dataset of approximately 600 records, we should be able to achieve fast search without introducing complicated infrastructure.

## 9\. Three-hour execution plan

We need to balance engineering quality, product design and deployment.

Available time

# 180 minutes

## 10\. What we should prioritize

| Must have | Nice to have | Avoid for now |
|--------|--------|--------|
| Exact name search | Matched text highlighting | Authentication |
| Fuzzy search | Copy CIN button | Complex databases |
| Partial name search | Search suggestions | AI-powered search |
| Former name search | Keyboard navigation | Dedicated search servers |
| CIN search | Shareable search URLs | User dashboards |
| Relevance ranking | Recent searches | External company APIs |
| State and status filters | Additional sorting | Unnecessary animations |
| Responsive UI |  |  |
| Helpful empty states |  |  |

The biggest mistake we could make within three hours is overengineering the solution.

The differentiating factor should be the quality of the search experience, not the number of technologies used.

## 11\. Next step

**Please upload the actual `companies.csv` file here.** I also attempted a direct download, but the host could not be resolved from my environment.

With the CSV, we can perform a proper dataset audit covering\:

- Exact schema and sample records.
- Missing-value counts and percentages for every column.
- Duplicate records and duplicate CINs.
- State-wise and status-wise distributions.
- Actual clusters of confusingly similar company names.
- Former-name conflicts and formatting patterns.
- Dataset-specific search test cases.
- A search strategy justified by the actual findings.

I have deliberately not started implementation or selected a technology stack. All the examples, metrics, UI concepts and time allocations above are preliminary proposals.

Our next decision should be driven by what the dataset actually contains, rather than forcing the dataset to fit a predetermined solution.

## Prompt:
29/12/2026, 20:23:47

Your initial analysis makes sense. I particularly like the distinction between finding a company and identifying the correct legal entity. Showing why a former-name match appeared is also something I'd like to retain.

I've attached the actual CSV so we can move beyond hypothetical examples.

Please analyse the file programmatically and give me the following:

- Actual record count, column names, data types and sample records.
- Missing values, duplicate records, duplicate company identification numbers and formatting inconsistencies.
- Available states and statuses with their respective record counts.
- How former company names are stored and whether a company can have multiple former names.
- Real examples of nearly identical company names that our search needs to distinguish.
- Any unusual records or naming patterns that could affect search accuracy.

I also want to handle mistyped company identification numbers carefully. We should help users discover possible matches without presenting an incorrect legal entity as a confirmed match.

Based on the actual data, prepare a representative set of search test cases with expected results that we can reuse after implementation.

One correction to our timeline: we need to reserve time for the mandatory demonstration video, AI chat exports and final submission checks.

Keep the findings concise and evidence-based. Separate actual dataset observations from recommendations, and don't modify the original dataset or start building the application yet. Let's use these findings to decide our architecture next.

[Attachment: companies (1).csv]

## Response:
29/12/2026, 20:23:49 · gpt-6-2

> **Inspecting company dataset structure and quality**
>
>
> ****
>
> 
>
> **Evaluating Company Name Delimiters and Matches**
>
>
> **Evaluating Company Name Delimiters and Matches**
>
> 
>
> Worked for 45s

# FileSure — Actual dataset audit and search requirements

I successfully loaded and analysed the attached `companies (1).csv` programmatically using Python and Pandas. The original dataset has not been modified.

The most significant finding is that **308 out of 600 records share their exact company name with at least one other record.** This makes your distinction between company discovery and legal entity identification particularly important.

# Part A — Actual dataset observations

## 1\. Dataset overview

Total company records

# 600

Columns

# 7

Unique CINs

# 600

Unique current names

# 424

Records with former names

# 90

Duplicate rows

# 0

### Schema and data types

| Column | Detected type | Meaning |
|--------|--------|--------|
| `company_number` | String | Company Identification Number (CIN) |
| `name` | String | Current registered company name |
| `old_name` | String | Former company name |
| `state` | String | Registered state or territory |
| `incorporated` | String (ISO date) | Incorporation date |
| `status` | String | Company registration status |
| `paid_up_capital_inr` | Integer (int64) | Paid-up capital in Indian rupees |

All incorporation dates are valid and can be converted into date objects.

### Actual sample records

**Chandika Textiles Private Limited**

U63241UP2023PTC100000

---

Former name

Not provided

State

Uttar Pradesh

Incorporated

22 July 2023

Status

Strike Off

Paid-up capital

₹1,42,00,000

**Quillon Agro India Private Limited**

U91543WB1991PTC100411

---

Former name

Everline Foods Pvt Ltd

State

West Bengal

Incorporated

4 October 1991

Status

Active

Paid-up capital

₹4,74,00,000

These are actual records from the uploaded CSV, not illustrative examples.

## 2\. Missing values, duplicates and data quality

### Missing values

| Column | Missing | Percentage |
|--------|--------|--------|
| `company_number` | 0 | 0% |
| `name` | 0 | 0% |
| `old_name` | 510 | 85% |
| `state` | 0 | 0% |
| `incorporated` | 0 | 0% |
| `status` | 0 | 0% |
| `paid_up_capital_inr` | 0 | 0% |

**Former-name availability**

# 15%

of companies have a recorded former name

Available: 90

Not provided: 510

Missing former names are not necessarily data errors. The dataset simply does not provide former-name information for those companies.

### Validation results

| Validation check | Result |
|--------|--------|
| Completely duplicated rows | 0 |
| Duplicate CINs | 0 |
| CINs failing basic structural validation | 0 |
| Invalid incorporation dates | 0 |
| CIN year vs incorporation year mismatches | 0 |
| CIN state code vs recorded state mismatches | 0 |
| Leading or trailing whitespace | 0 |
| Repeated whitespace | 0 |
| Non-ASCII text values | 0 |
| Zero or negative paid-up capital | 0 |

Additional observations\:

- Earliest incorporation: 5 January 1985.
- Latest incorporation: 17 December 2024.
- Minimum paid-up capital: ₹2,00,000.
- Maximum paid-up capital: ₹4,99,00,000.

**Conclusion\:** The dataset is structurally clean. The primary difficulty is search ambiguity rather than missing or corrupted data. CIN validation here confirms structural consistency, not authenticity against government records.

## 3\. State and status distribution

## Companies by state

10 states and territories · 600 records

## Companies by status

There are 261 non-active companies, representing 43.5% of the dataset. Excluding them by default would hide a substantial portion of the available records.

## 4\. Identical and nearly identical company names

This is the most important finding in the audit.

# 51.3% of records have non-unique names

Shared company names

# 308

Unique company names

# 292

---

There are 132 groups of companies sharing identical registered names.

### Most frequently repeated names

| Exact company name | Records |
|--------|--------|
| Manthan Logistics Private Limited | 5 |
| Devgiri Chemicals Private Limited | 5 |
| Vasundhra Chemicals Private Limited | 5 |
| Kaveriya Trading Private Limited | 5 |
| Sahyadriya Foods Private Limited | 4 |
| Parvatiya Trading Private Limited | 4 |
| Yashodeep Agro Private Limited | 4 |
| Rangoliya Textiles Private Limited | 4 |

### Real example: Kaveriya Trading Private Limited

All five records below have exactly the same current registered name.

| CIN | State | Status | Year |
|--------|--------|--------|--------|
| U34950MH2019PTC101370 | Maharashtra | Strike Off | 2019 |
| U50182KA1985PTC129592 | Karnataka | Strike Off | 1985 |
| U36548UP1993PTC155348 | Uttar Pradesh | Active | 1993 |
| U66002MH2011PTC161650 | Maharashtra | Under Liquidation | 2011 |
| U80190KA2024PTC165760 | Karnataka | Active | 2024 |

There is also a closely related name, **Kaveriya Trading India Private Limited**, registered in Tamil Nadu with CIN `U63583TN2003PTC100274`\.

This proves that even an exact company name combined with a state may not uniquely identify a company.

### Real example: Lotusfield Chemicals

Small differences such as `India`, `(India)`, `Limited` and `Private Limited` are meaningful for identifying legal entities, even when they are treated flexibly during search.

## 5\. Former company names

### How they are stored

The `old_name` column contains a single plain-text string or an empty value.

| Observation | Count |
|--------|--------|
| Records with former names | 90 |
| Records without former names | 510 |
| Distinct non-empty former names | 86 |
| Former names using `Pvt Ltd` | 35 |
| Records containing multiple identifiable former names | 0 |
| Former names shared by multiple records | 4 |

No comma, semicolon, pipe, slash or newline separators were found in former-name values.

Therefore, the current dataset does not require parsing arrays of historical names. It provides at most one recorded former name per company.

### Challenge 1: Former names completely different from current names

| Former name | Current name |
|--------|--------|
| Everline Foods Pvt Ltd | Quillon Agro India Private Limited |
| Parvatiya Logistics Pvt Ltd | Aarohan Steels Private Limited |
| Devgiri Software Pvt Ltd | Orchidale Foods Private Limited |
| Harbourly Electricals Private Limited | Manthan Logistics Private Limited |

Searching only current company names would fail to retrieve these entities using their former names.

### Challenge 2: Multiple companies sharing a former name

Four former names occur twice\:

| Former name | Occurrences |
|--------|--------|
| Lotusfield Healthcare Pvt Ltd | 2 |
| Indrayani Healthcare Private Limited | 2 |
| Rangoliya Steels Private Limited | 2 |
| Aarohan Foods Pvt Ltd | 2 |

A former-name match is therefore not necessarily a unique match.

### Challenge 3: Former names conflicting with current names

This is a particularly interesting finding.

- 30 former-name records exactly match a current company name somewhere in the dataset.
- 53 former-name records match a current company name after normalizing abbreviations, case, spaces and punctuation.

That means **58.9% of recorded former names overlap with current names after normalization.**

For example, searching for `Lotusfield Healthcare` should discover all three of these companies\:

Current name match

**Lotusfield Healthcare Private Limited**

U90022DL2017PTC126578

Delhi · Strike Off

---

Former name match

**Tarangini Foods Private Limited**

Formerly: Lotusfield Healthcare Pvt Ltd

U95186RJ1992PTC115207

Rajasthan · Active

---

Former name match

**Udayan Packaging Private Limited**

Formerly: Lotusfield Healthcare Pvt Ltd

U60065GJ2012PTC149868

Gujarat · Under Liquidation

This is an excellent real example to include in our eventual demonstration video. It showcases former-name search, abbreviation handling, relevance ranking and entity identification together.

## 6\. Unusual naming patterns

| Actual observation | Search implication |
|--------|--------|
| 506 names end in `Private Limited` | Common suffixes have low distinguishing value |
| 94 names end in `Limited` without `Private` | Legal suffix differences must be preserved |
| 20 names contain `(India)` | Parentheses should not prevent matching |
| 35 former names use `Pvt Ltd` | Abbreviation normalization is necessary |
| 132 groups share identical current names | Names cannot serve as unique identifiers |
| 4 former names are shared | Aliases cannot serve as unique identifiers |
| Repeated prefixes such as Kaveriya, Manthan and Devgiri | Prefix-only searches may produce many candidates |
| Repeated industry words such as Trading, Foods and Chemicals | Fuzzy matching on generic words can produce irrelevant results |

There are no obvious structural data-quality problems requiring us to clean or rewrite the original CSV.

The naming patterns are the actual challenge.

---

# Part B — Recommendations based on the findings

## 7\. Search behaviour

I recommend treating search relevance and legal identity as two separate concerns.

**User search query**

Company name, former name or CIN

**Name search**

Exact, partial and fuzzy matching

**CIN search**

Exact lookup or possible corrections

**State and status filters**

**Ranked results with match explanations**

Original name · CIN · State · Status · Incorporation date

The important principles are\:

- Use CIN as the unique record identifier.
- Never merge companies just because their names match.
- Normalize names for searching, but display their original values.
- Search current and former names independently.
- Prioritize distinctive words over generic legal suffixes.
- Preserve all four company statuses by default.
- Explain former-name matches explicitly.
- Use incorporation dates and paid-up capital as additional distinguishing information.

These are behavioural recommendations, not architectural or technology decisions.

## 8\. Handling mistyped CINs safely

I agree with your concern. A CIN typo should not be handled in exactly the same way as a company name typo.

For legal and financial users, the cost of identifying the wrong company is potentially much higher than the cost of returning no exact match.

### Proposed behaviour

| CIN input | Expected behaviour |
|--------|--------|
| Exact CIN | Return the corresponding company as an exact match |
| Lowercase CIN | Normalize case and perform exact lookup |
| Accidental spaces | Remove whitespace and perform exact lookup |
| Incomplete CIN | Show matching candidates as partial matches |
| One incorrect character | Offer close CIN suggestions |
| Multiple incorrect characters | Avoid weak or misleading suggestions |
| Valid-looking but nonexistent CIN | Clearly state that no exact match exists |
| Typo that happens to be another valid CIN | Return the entered CIN's entity; do not infer the user's intended company |

### Example using an actual company

Actual CIN: `U63241UP2023PTC100000`

Mistyped CIN: `U63241UP2023PTC100001`

U63241UP2023PTC100001

---

**No exact CIN match found**

We found a similar company identification number. Please verify the details before selecting a company.

Possible match — not confirmed

**Chandika Textiles Private Limited**

U63241UP2023PTC10000**0**

Uttar Pradesh · Strike Off

Incorporated: 22 July 2023

---

Difference: final character

Entered

10000**1**

Possible match

10000**0**

**Recommendation\:** Start with conservative CIN suggestions allowing a single-character insertion, deletion, substitution or adjacent transposition. Never automatically replace the user's input or label a fuzzy CIN result as an exact match.

---

# Part C — Search testing

## 9\. Representative test cases

The following expected results are grounded in the actual dataset. These are acceptance tests for our future implementation, not results from an already implemented search engine.

### Current-name search

| ID | Search query | Expected result |
|--------|--------|--------|
| T01 | Kaveriya Trading Private Limited | All 5 exact-name records prioritized |
| T02 | Kaveriya Trading | All 6 relevant records retrieved |
| T03 | Kaveriya Tradng | Relevant Kaveriya Trading companies appear among top results |
| T04 | kaveriya trading private limited | Same exact-name matches as T01 |
| T05 | Kaveriya Trading Pvt Ltd | All 5 normalized exact-name matches |
| T06 | Trading Kaveriya | All 6 relevant records discoverable |
| T07 | Lotusfield Chemicals | All 4 relevant companies retrieved |
| T08 | Lotusfield Chemicals India Limited | `U79601GJ1996PLC163431` prioritized despite parentheses |
| T09 | Chandika Agro | Both matching companies retrieved separately |
| T10 | Chandka Textiles | Chandika Textiles matches appear among top results |

### Former-name search

| ID | Search query | Expected result |
|--------|--------|--------|
| T11 | Everline Foods Pvt Ltd | Quillon Agro India Private Limited |
| T12 | Everline Foods Private Limited | Same entity as T11 |
| T13 | Everline Fods | Quillon Agro India Private Limited discoverable |
| T14 | Lotusfield Healthcare | 1 current-name match and 2 former-name matches |
| T15 | Manthan Infra Private Limited | 2 exact current-name matches and Kaveriya Logistics as a former-name match |
| T16 | Rangoliya Steels | 1 current-name match and 3 former-name matches |
| T17 | Aarohan Foods | 2 current-name matches and 2 former-name matches |

Every former-name result must display its matching alias and its actual current registered name.

### CIN search

| ID | Search query | Expected result |
|--------|--------|--------|
| T18 | `U63241UP2023PTC100000` | Exact match: Chandika Textiles |
| T19 | `u63241up2023ptc100000` | Same exact match as T18 |
| T20 | `U63241 UP2023 PTC100000` | Same match after whitespace normalization |
| T21 | `U63241UP2023PTC100001` | No exact match; Chandika Textiles suggested |
| T22 | `U63241UP2023PTC10000` | Chandika Textiles as an incomplete CIN candidate |
| T23 | `U62341UP2023PTC100000` | Chandika Textiles as a possible transposition correction |
| T24 | `U00000TN2020PTC999999` | No exact match; no weak suggestions |

### Filters and edge cases

| ID | Input | Expected result |
|--------|--------|--------|
| T25 | Kaveriya Trading + Maharashtra | 2 records |
| T26 | Kaveriya Trading + Karnataka | 2 records |
| T27 | Kaveriya Trading + Karnataka + Active | `U80190KA2024PTC165760` |
| T28 | Kaveriya Trading + Maharashtra + Active | No filtered matches; offer to clear filters |
| T29 | Lotusfield Healthcare + Active | Tarangini Foods as a former-name match |
| T30 | No query + Tamil Nadu | 52 records, if browse mode is supported |
| T31 | No query + Amalgamated | 91 records, if browse mode is supported |
| T32 | Empty or whitespace-only input | Consistent initial state |
| T33 | `zzzxqv987` | No relevant matches |
| T34 | `@#$%` | Graceful handling without errors |

For fuzzy queries, these tests specify relevant expected entities rather than demanding an exact result count. Additional genuinely relevant results may be acceptable.

## 10\. How we measure success

| Metric | Proposed acceptance target |
|--------|--------|
| Exact CIN accuracy | 100% across all 600 CINs |
| Exact-name retrieval | 100% of records sharing the queried name |
| Former-name retrieval | All 90 alias-bearing records discoverable |
| Fuzzy search Recall\@5 | At least 90% on unambiguous typo tests |
| Filter correctness | 100% |
| Duplicate entity results | 0 repeated CINs within a result set |
| Incorrectly confirmed fuzzy CIN matches | 0 |
| Search computation latency | 95th percentile under 100 ms on a typical test device |
| Representative acceptance tests | All 34 passing |

An important change from our initial plan is that **Top-1 accuracy alone is not a suitable metric for company-name searches** because many names correspond to multiple entities.

We should measure whether all relevant entities are retrieved, whether stronger matches rank above weaker ones, and whether users can distinguish them.

With only 600 records, we can also automate exhaustive exact CIN, exact name and former-name tests instead of relying exclusively on manual testing.

---

# Part D — Revised three-hour timeline

## 11\. Development and submission schedule

We should reserve the final 45 minutes for mandatory deliverables and submission rather than spending the entire three hours developing.

Planning, development and deployment

# 135 min

Demo and submission

# 45 min

This schedule assumes the full three-hour development window is still available. The exact demonstration video format and submission requirements have not yet been verified against the assessment instructions.

For the video, the strongest dataset-specific scenarios would be Kaveriya Trading's identical names, Lotusfield Healthcare's former-name conflicts, a misspelled name, a mistyped CIN and a filter-induced empty result.

---

## 12\. Final conclusions before architecture selection

| Finding | Decision it supports |
|--------|--------|
| Only 600 records | Avoid unnecessary infrastructure |
| 600 unique CINs | Use CIN as the primary identifier |
| 51.3% of records share names | Never deduplicate by company name |
| 58.9% of former names overlap normalized current names | Search both fields and explain matches |
| Structurally clean dataset | Preserve the original CSV |
| 43.5% of companies are non-active | Include all statuses by default |
| Similar CINs could identify different entities | Separate exact lookup from suggestions |
| Three-hour deadline | Prioritize search correctness over feature count |

**The key product differentiator should be trustworthy company discovery, not just fuzzy search.**

Our next architecture discussion should focus on three decisions: where search executes, how matching and relevance ranking are implemented, and how we keep the application simple enough to deploy reliably within the available time.

No application code has been written, no technology stack has been finalized, and the original CSV remains unchanged.

## Prompt:
29/12/2026, 20:30:28

The dataset findings have changed how I look at this problem. Since more than half the records share their company name with another record, I think we should treat company discovery and legal entity identification as separate concerns.

I'd like to use CIN as the unique identifier, preserve every company record, and show the registered name, CIN, state, status and incorporation date prominently. Paid-up capital can provide additional context where useful.

Since we only have 600 records, I don't think we need a backend, database or dedicated search server. I'm leaning towards a lightweight, client-side application that is easy to deploy and maintain.

For the frontend, I'm considering React with Vite. For the search engine, I'd like to compare Fuse.js, a custom matching algorithm and a hybrid approach combining deterministic matching with fuzzy search.

Evaluate these options based on our actual dataset, particularly the repeated company names, overlapping former names and common legal suffixes. Explain which approach you recommend and why.

I want the search logic to follow a few principles:

- Exact CIN matches should take priority, while mistyped CIN suggestions must be clearly separated from confirmed matches.
- Exact and normalized name matches should rank above weaker fuzzy matches.
- Current and former names should be searched independently, with an explanation when a former name matches.
- Generic words and legal suffixes should not dominate fuzzy matching, but meaningful differences between legal company names must be preserved.
- State and status filters should work together without changing the relative relevance of matching companies.
- Ranking should be deterministic, and results should never contain duplicate CINs.

We also haven't finalized the empty-search behaviour. I'd prefer a welcoming initial state when nothing is entered, while allowing users to browse companies when they select a filter without entering a name. Evaluate whether this is a sensible choice.

Propose the final technology stack, modular folder structure, data flow and search-ranking logic. Explain how the CSV will be loaded, normalized and searched, including how we handle short, unrelated and excessively long queries.

Use the Kaveriya Trading and Lotusfield Healthcare examples to walk me through the proposed ranking process.

Keep the architecture simple enough for me to explain and modify during a live interview. Avoid unnecessary dependencies and features. We also need to preserve enough time for testing, deployment and the mandatory submission deliverables.

Don't implement the application yet. I want to understand and approve the technical approach first.

## Response:
29/12/2026, 20:30:53 · gpt-6-2-thinking

> **Searched 5 websites**
>
> 
>
> Worked for 28s

# FileSure - Proposed application architecture

Based on our dataset findings and the three-hour deadline, I recommend a **client-side React application using Vite, with a hybrid search engine combining deterministic matching and Fuse.js**\.

The most important architectural decision is to retain control over search relevance and legal entity identification ourselves, while using an existing fuzzy-search library to handle spelling errors.

With 600 records, we do not need a backend, database or dedicated search server. Adding those components would increase development and deployment complexity without providing a meaningful benefit for this assessment.

## 1\. Comparing the search approaches

| Capability | Fuse.js alone | Custom algorithm | Hybrid approach |
|--------|--------|--------|--------|
| Typo tolerance | Excellent | Must implement | Excellent |
| Exact CIN priority | Requires extra logic | Excellent | Excellent |
| Repeated company names | Supported | Fully controlled | Fully controlled |
| Former-name match explanation | Supported | Fully controlled | Fully controlled |
| Legal suffix handling | Requires preprocessing | Fully controlled | Fully controlled |
| Deterministic ranking | Requires additional rules | Excellent | Excellent |
| Development effort | Low | High | Moderate |
| Testing complexity | Moderate | High | Moderate |
| Interview explainability | Good | Good | Excellent |
| Suitability for this assessment | Good | Reasonable | **Best fit** |

### Option A - Fuse.js alone

Fuse.js would simplify misspelled and partial-name searching. However, relying entirely on its relevance scores would give us less explicit control over business-specific ranking rules.

In our dataset\:

- 308 records share their current company name with other records.
- 90 records have former names.
- 506 current names end in `Private Limited`\.
- Former names frequently overlap with other companies' current names.

A generic fuzzy score alone is not sufficient to express the importance of these distinctions.

### Option B - Fully custom search algorithm

We could implement exact matching, substring matching, token matching and edit-distance algorithms ourselves.

This would provide maximum control and eliminate the fuzzy-search dependency, but it would also require additional development, threshold calibration and testing. With a strict deadline, implementing a complete fuzzy engine ourselves is an unnecessary risk.

### Option C - Hybrid search (recommended)

We implement the business rules ourselves and delegate spelling similarity calculations to Fuse.js.

**Hybrid search engine**

Single entry point for every search query

**Deterministic matching**

---

Exact CIN lookup

Exact names

Normalized names

Partial and token matches

Ranking priorities

**Fuzzy matching**

---

Spelling mistakes

Missing characters

Extra characters

Approximate name similarity

**Merge, rank and deduplicate by CIN**

Apply state and status filters without reranking

This gives us the flexibility of fuzzy search without delegating important legal identification decisions to a generic similarity algorithm.

---

## 2\. Proposed final technology stack

| Technology | Purpose | Reason |
|--------|--------|--------|
| React | User interface | Reusable components and reactive search |
| Vite | Build tool | Simple setup and static deployment |
| JavaScript (ES6+) | Application logic | Easy to develop and explain |
| Fuse.js | Fuzzy name matching | Avoid implementing a fuzzy engine from scratch |
| Papa Parse | CSV parsing | Reliable handling of CSV fields and quotations |
| CSS | Styling and responsiveness | Full design control without extra frameworks |
| Vitest | Search logic testing | Automated acceptance tests |
| Git + GitHub | Version control | Source code submission |
| Vercel | Deployment | Straightforward static application hosting |

Vite supports importing local assets as raw text, Papa Parse supports header-based CSV parsing, and Fuse.js provides configurable fuzzy-search thresholds and relevance scores. These capabilities directly support our proposed architecture. \[[Features](https://vite.dev/guide/features.html?utm_source=chatgpt.com); [Documentation](https://www.papaparse.com/docs.html?utm_source=chatgpt.com); [Fuzzy Search](https://www.fusejs.io/api/options.html?utm_source=chatgpt.com)\]

### What we deliberately avoid

- Node.js backend or Express server.
- MongoDB, PostgreSQL or Firebase.
- Redux or other global state management libraries.
- Elasticsearch or Algolia.
- Tailwind or large UI component libraries.
- Authentication and external APIs.

The only additional runtime dependencies beyond React would be **Fuse.js and Papa Parse**\.

JavaScript rather than TypeScript is a deliberate recommendation based on the deadline. If you're already comfortable with TypeScript, it would also be a reasonable choice.

---

## 3\. Application architecture

```svg
<svg viewBox="0 0 340 430" width="100%" xmlns="http://www.w3.org/2000/svg"><rect x="85" y="5" width="170" height="48" rx="8" fill="#64748b" fill-opacity=".12" stroke="#64748b" /><text x="170" y="25" font-size="13" font-weight="600" text-anchor="middle" fill="currentColor">Original companies.csv</text><text x="170" y="40" font-size="10" text-anchor="middle" fill="currentColor">600 records · 7 fields</text><path d="M170 53 V72" stroke="#8793a0" fill="none" /><path d="M166 67 L170 73 L174 67" stroke="#8793a0" fill="none" /><rect x="85" y="74" width="170" height="44" rx="8" fill="#64748b" fill-opacity=".12" stroke="#64748b" /><text x="170" y="92" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">Data loader</text><text x="170" y="107" font-size="10" text-anchor="middle" fill="currentColor">Parse · Validate · Normalize</text><path d="M170 118 V132 H87 V145 M170 132 H253 V145" stroke="#8793a0" fill="none" /><rect x="9" y="145" width="156" height="60" rx="8" fill="#6488bd" fill-opacity=".13" stroke="#6488bd" /><text x="87" y="165" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">Original records</text><text x="87" y="181" font-size="10" text-anchor="middle" fill="currentColor">Display values</text><text x="87" y="194" font-size="10" text-anchor="middle" fill="currentColor">CIN lookup map</text><rect x="175" y="145" width="156" height="60" rx="8" fill="#6488bd" fill-opacity=".13" stroke="#6488bd" /><text x="253" y="165" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">Search indexes</text><text x="253" y="181" font-size="10" text-anchor="middle" fill="currentColor">Current names</text><text x="253" y="194" font-size="10" text-anchor="middle" fill="currentColor">Former names</text><path d="M87 205 V220 H170 V234 M253 205 V220 H170" fill="none" stroke="#8793a0" /><rect x="76" y="234" width="188" height="62" rx="8" fill="#398777" fill-opacity=".14" stroke="#398777" /><text x="170" y="254" font-size="13" font-weight="600" text-anchor="middle" fill="currentColor">Hybrid search engine</text><text x="170" y="270" font-size="10" text-anchor="middle" fill="currentColor">Exact · Partial · Fuzzy</text><text x="170" y="284" font-size="10" text-anchor="middle" fill="currentColor">Ranking · CIN deduplication</text><path d="M170 296 V314" stroke="#8793a0" /><rect x="76" y="314" width="188" height="38" rx="8" fill="#64748b" fill-opacity=".12" stroke="#64748b" /><text x="170" y="337" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">State + status filtering</text><path d="M170 352 V370" stroke="#8793a0" /><rect x="76" y="370" width="188" height="52" rx="8" fill="#6488bd" fill-opacity=".13" stroke="#6488bd" /><text x="170" y="390" font-size="13" font-weight="600" text-anchor="middle" fill="currentColor">React interface</text><text x="170" y="406" font-size="10" text-anchor="middle" fill="currentColor">Results · Match reasons · Empty states</text></svg>
```

All processing takes place within the user's browser. The deployment server only serves static files.

We will separate the application into three logical layers\:

| Layer | Responsibility |
|--------|--------|
| Data layer | Load, validate and prepare company records |
| Search layer | Matching, relevance ranking, CIN suggestions and filtering |
| Presentation layer | Search input, filters, result cards and user feedback |

The benefit of this separation is that we can modify the search algorithm without touching the UI and test search correctness without opening a browser.

## 4\. Proposed modular folder structure

**filesure-company-search/**

**src/**

data/

companies.csv

loadCompanies.js

search/

components/

styles/

global.css

App.jsx

main.jsx

### Important module responsibilities

| Module | Responsibility |
|--------|--------|
| `loadCompanies.js` | Parse CSV, validate fields and prepare records |
| `normalize.js` | Normalize names, suffixes, punctuation and query text |
| `searchEngine.js` | Initialize Fuse indexes, match names, rank and deduplicate |
| `cinSearch.js` | Exact CIN lookup, incomplete CINs and typo suggestions |
| `filters.js` | State and status filtering |
| `searchEngine.test.js` | Automated dataset-specific tests |
| `App.jsx` | Manage query, filters and UI state |

We don't need additional service layers, repositories, custom hooks or design patterns unless a genuine requirement arises.

---

## 5\. CSV loading and data preparation

### Step 1 - Store the original CSV locally

Place the uploaded dataset inside `src/data/companies.csv`\.

Rather than fetching it from the FileSure website whenever someone visits our application, Vite will include it in the application build as a local asset.

This eliminates runtime dependence on FileSure's server and avoids external availability and CORS problems.

### Step 2 - Parse once

Papa Parse will convert the CSV into 600 JavaScript objects when the data module initializes.

During parsing, we will\:

- Validate the seven expected column names.
- Check that each CIN exists and is unique.
- Convert paid-up capital into a number.
- Represent empty former names as null.
- Preserve incorporation dates in ISO format.
- Handle parsing or validation failures explicitly.

### Step 3 - Preserve original data and derive searchable values

We should maintain two representations of each company.

**Original record**

Used for display

---

name

Lotusfield Chemicals (India) Limited

company\_number

U79601GJ1996PLC163431

state

Gujarat

**Derived search fields**

Used internally

---

normalizedName

lotusfield chemicals india limited

coreName

lotusfield chemicals india

legalSuffix

limited

We are not cleaning or rewriting the CSV itself. We are deriving additional in-memory fields for efficient searching.

### Step 4 - Prepare search indexes

| Index | Contents |
|--------|--------|
| CIN lookup map | 600 unique CIN-to-company mappings |
| Current-name Fuse index | 600 searchable current names |
| Former-name Fuse index | 90 non-empty former names |
| Filter options | 10 states and 4 statuses |

These indexes should be initialized once, not reconstructed on every keystroke.

---

## 6\. Name normalization strategy

Normalization needs to be conservative because this is legal company data.

| Transformation | Before | After |
|--------|--------|--------|
| Lowercase | Kaveriya Trading | kaveriya trading |
| Trim whitespace | ` Kaveriya ` | `kaveriya` |
| Collapse spaces | Kaveriya   Trading | Kaveriya Trading |
| Standardize abbreviations | Pvt. Ltd. | private limited |
| Normalize parentheses | Chemicals (India) | Chemicals India |
| Derive core name | Kaveriya Trading Private Limited | kaveriya trading |

### Why we need two normalized forms

Consider these actual names\:

**Lotusfield Chemicals India Private Limited**

Full normalized name

lotusfield chemicals india private limited

Core name

lotusfield chemicals india

---

**Lotusfield Chemicals (India) Limited**

Full normalized name

lotusfield chemicals india limited

Core name

lotusfield chemicals india

Both companies have the same core name but different legal suffixes.

If we permanently removed legal suffixes, we would lose meaningful information and incorrectly treat these names as equivalent.

Instead\:

**Full normalized names determine exact matching. Core names improve approximate matching. CIN determines legal identity.**

### Generic words

Words such as `Trading`, `Chemicals`, `Foods`, `India` and `Logistics` appear frequently in our dataset.

Unlike legal suffixes, we should not remove these words. They are meaningful components of company names.

For fuzzy matching, we can downweight frequently occurring tokens and give more importance to distinctive words such as `Lotusfield` and `Kaveriya`\.

For the first version, simple token-frequency weighting or a distinctive-token requirement is sufficient. We do not need a complex natural language processing system.

---

## 7\. Search-ranking algorithm

I recommend **tier-based ranking rather than combining everything into one arbitrary numerical score**\.

This provides a strong guarantee that a fuzzy result cannot accidentally outrank an exact name match.

### Proposed name-ranking tiers

Exact CIN lookup takes precedence over all these tiers and follows its own dedicated search path.

### Ranking within the same tier

If multiple records have the same matching tier, use the following tie-breakers\:

1. Explicit legal suffix agreement, if the user provided a suffix.
2. Distinctive query-token coverage.
3. Match quality, such as exact core name before a broader substring match, or Fuse score for fuzzy results.
4. Current-name match before former-name match when fuzzy scores are equal.
5. Registered company name in alphabetical order.
6. CIN in alphabetical order.

The final CIN comparison ensures that equally relevant records always appear in the same order.

We should **not** automatically rank active, newer or higher-capital companies above other companies. None of those characteristics necessarily indicate the company the user intended.

### Deduplication

A company may match through several mechanisms\:

- Exact current name.
- Normalized current name.
- Former name.
- Fuzzy name matching.

Each company must appear only once.

We maintain a map keyed by CIN, retain its strongest match and optionally preserve any additional match reasons.

---

## 8\. Fuse.js configuration

Fuse.js should be responsible for approximate name matching, not our entire relevance-ranking system.

| Configuration | Proposed starting value | Purpose |
|--------|--------|--------|
| `includeScore` | `true` | Obtain fuzzy match quality |
| `threshold` | `0.30` | Conservative typo tolerance |
| `ignoreLocation` | `true` | Match words anywhere in a company name |
| `minMatchCharLength` | `3` | Reduce very short fuzzy matches |
| `ignoreFieldNorm` | `true` | Avoid favouring shorter names simply because of length |

Fuse scores generally range from zero for a perfect match toward one for poorer matches. Its scoring behaviour can also be affected by field length and search configuration. \[[Fuzzy Search](https://www.fusejs.io/api/options.html?utm_source=chatgpt.com); [Fuse/docs/fuzzy-search.md at main · krisk/Fuse](https://github.com/krisk/fuse/blob/main/docs/fuzzy-search.md?utm_source=chatgpt.com)\]

We will search current and former core names independently using equivalent configurations.

Importantly, a threshold of `0.30` is a starting point, not a verified optimal value. We will tune it against our actual test queries.

**Understanding fuzzy thresholds**

Strict matching

Loose matching

> **Slider**
>
> Current value unavailable.
>
> **Range:** 0 to 0.6
>
> **Step:** 0.05
>
> **Scale labels:** 0 - 0 · 0.3 - 0\.30 · 0.6 - 0\.60

Illustrative similarity scores for understanding threshold behaviour, not measured Fuse.js results from our CSV.

We should also prevent fuzzy matches based solely on generic tokens when the query includes a distinctive company-name token.

For instance, searching `Kaveriya Tradng` should not return dozens of unrelated companies simply because they contain `Trading`\.

---

## 9\. CIN search architecture

CIN search needs a separate function because its accuracy requirements differ from name search.

**Normalize CIN input**

Uppercase and remove accidental whitespace

**Exact lookup using CIN map**

Found

Exact CIN match

Return only the corresponding company.

Not found

**Check partial or similar CINs**

Return clearly labelled unconfirmed candidates.

### Identifying a CIN query

A complete CIN contains 21 characters. However, users may mistype characters or enter an incomplete number.

We should detect both structurally valid CINs and strongly CIN-like strings containing recognizable letter-number sequences.

We should not classify every alphanumeric company name as a CIN query.

### Mistyped CIN algorithm

For CIN suggestions, I would use a small custom single-edit comparison supporting\:

- One character substitution.
- One missing character.
- One extra character.
- One adjacent-character transposition.

There is no need to install another edit-distance library for this narrowly defined requirement.

Partial CIN candidates can be supported through prefix matching once a sufficiently long identifier fragment has been entered, initially around eight characters with a recognizable CIN pattern.

Suggestions should be limited to a small number, such as five, with a clear indication if additional candidates exist.

### Critical distinction

| Exact CIN lookup | Similar CIN suggestion |
|--------|--------|
| Entered CIN exists | Entered CIN does not exist |
| Exact identifier match in dataset | Possible intended identifier |
| Normal search result | Separate suggestions section |
| No correction required | User must verify company details |

An exact match means the CIN exists in our supplied dataset. It does not mean we have independently verified the company against an official government registry.

---

## 10\. Walkthrough - Kaveriya Trading

Let's apply the proposed ranking rules to the six relevant current-name records identified during our audit.

## Ranking walkthrough

Interactive illustration using audited current-name records

Kaveriya Trading Private Limited

Kaveriya Trading Pvt Ltd

Kaveriya Trading

Kaveriya Tradng

State

Current selection unavailable.

Status

Current selection unavailable.

---

**illustrated matches**

[Reset]

This demonstrates the proposed ranking rules, not a running search engine. Fuzzy ordering remains illustrative. The Tamil Nadu record's status was not established in our earlier findings, so it is omitted from status-specific examples.

### What this demonstrates

For the complete registered name, five companies receive the same exact-match tier. The India variant ranks below them.

For the abbreviated name, normalization retrieves the same five companies.

For the partial query, all six current-name candidates are discoverable.

If Karnataka and Active are selected together, the intended matching record is\:

`U80190KA2024PTC165760`

Filtering removes other results but does not change the relevance of the remaining company.

---

## 11\. Walkthrough - Lotusfield Healthcare

This example is particularly valuable because it demonstrates overlapping current and former names.

**Query\:** `Lotusfield Healthcare`

Rank 1 · Tier 5

Current-name match

**Lotusfield Healthcare Private Limited**

U90022DL2017PTC126578

Delhi · Strike Off

---

Reason: Exact core name matches the query.

---

Rank 2 · Tier 6

Former-name match

**Tarangini Foods Private Limited**

Formerly known as

Lotusfield Healthcare Pvt Ltd

U95186RJ1992PTC115207

Rajasthan · Active

---

Rank 3 · Tier 6

Former-name match

**Udayan Packaging Private Limited**

Formerly known as

Lotusfield Healthcare Pvt Ltd

U60065GJ2012PTC149868

Gujarat · Under Liquidation

The current-name match receives priority for this partial query. The two former-name matches are ordered deterministically by registered name.

However, if the user searches the complete historical spelling `Lotusfield Healthcare Pvt Ltd`, the two exact former-name matches receive tier 2, while the normalized current-name match receives tier 3.

This is intentional: a stronger exact match should outrank a weaker normalized match, even when the stronger match is historical.

If the user selects **Active**, only Tarangini Foods remains from these three candidates. Its former-name explanation remains visible.

This demonstrates why searching aliases independently is important.

---

## 12\. Empty-search behaviour

I agree with your proposed approach. A welcoming initial state combined with filter-based browsing makes the application feel purposeful rather than like a raw database viewer.

- Initial
- Browse
- No results
Current selection unavailable.

# Find the right company

Search by registered name, former name or CIN.

All statuses

---

Conceptual UI states for the proposed application.

The behaviour would be\:

| Query | Filters | Application state |
|--------|--------|--------|
| Empty | None | Welcoming initial state |
| Empty | State selected | Browse companies in that state |
| Empty | Status selected | Browse companies with that status |
| Empty | Both selected | Browse companies satisfying both |
| Non-empty | None | Ranked search results |
| Non-empty | Both selected | Filtered ranked results |
| Non-empty | No matches anywhere | Search guidance |
| Non-empty | Matches excluded by filters | Clear-filter guidance |

In browse mode, sort alphabetically by company name and then CIN.

In search mode, use relevance ranking.

There is no need to display all 600 companies on the initial page.

---

## 13\. Short, unrelated and excessively long queries

We should define predictable boundaries rather than sending every input directly to Fuse.js.

| Input type | Proposed handling |
|--------|--------|
| Empty or whitespace | Initial or browse state |
| One character | Prompt user to enter more characters |
| Two characters | Allow deterministic prefix matching only |
| Three characters | Allow deterministic name and token matching |
| Four or more characters | Enable qualified fuzzy search |
| Only punctuation | Ask for a valid name or CIN |
| Legal suffix only | Encourage a more specific company name |
| Generic industry word | Return legitimate deterministic matches |
| Unrelated text | Return no results, not forced fuzzy suggestions |
| CIN-like query | Route to dedicated CIN search |
| Excessively long query | Limit to 150 characters and communicate the limit |

The length thresholds are proposed defaults to validate during testing.

### Performance

For this dataset, we should initially search synchronously as the user types.

React state only needs to manage the query, selected state, selected status and any result-display limit.

We can memoize search results using the query as a dependency and apply filters separately. This prevents re-running fuzzy search whenever a filter changes.

I would not introduce web workers, asynchronous search infrastructure or a large debouncing delay. If actual performance measurements reveal a problem, a small debounce can be added later.

---

## 14\. Result presentation

The interface should emphasize identity rather than showing a meaningless similarity percentage.

## Kaveriya Trading Private Limited

Active

Company Identification Number (CIN)

U80190KA2024PTC165760

[Copy]

---

Registered state

**Karnataka**

Incorporation year

**2024**

---

Exact registered-name match

The final application would show the complete incorporation date and paid-up capital from the original record. I've omitted their unconfirmed exact values in this preview.

A copy-CIN button is worth including because it directly supports the workflow of CAs and lawyers.

I would avoid displaying artificial confidence percentages such as "95% accurate match." Fuse scores are similarity measurements, not probabilities that we found the correct legal entity.

---

## 15\. Testing architecture

We will make the search engine independent of React so that Vitest can test the logic directly.

| Test category | Coverage |
|--------|--------|
| Data integrity | All 600 records and unique CINs preserved |
| Exact CIN lookup | Test every CIN |
| Exact name retrieval | Test all 424 distinct current names |
| Former-name retrieval | Test all 90 former-name-bearing records |
| Fuzzy matching | Representative misspellings from our earlier test plan |
| Ranking precedence | Exact and normalized matches outrank fuzzy matches |
| Deduplication | No repeated CINs within a result set |
| Combined filters | Every result satisfies both selected filters |
| Ranking stability | Filtering preserves relative result order |
| CIN corrections | Suggestions never become confirmed matches |
| Determinism | Repeated queries return identical result ordering |
| Invalid input | Empty, punctuation-only, unrelated and long queries |

Our previous 34 acceptance cases can serve as the starting regression suite, supplemented by exhaustive exact-match tests.

Before submission, we should also test the deployed page manually on mobile and desktop, check the browser console and verify that refreshing the deployed site works.

---

## 16\. Revised implementation timeline

We now have a clearer architecture, which reduces the planning time required once implementation begins.

Build, test and deploy

# 135 min

Mandatory deliverables

# 45 min

**Hard development cutoff: 2 hours and 15 minutes.**

Even if we identify additional nice-to-have improvements, we should stop development at that point and protect the submission window.

This timeline assumes the full 180 minutes are available from the start of implementation. We will need to adjust it if our planning time counts toward the assessment deadline.

---

## 17\. Architecture decisions for approval

## Architecture review

/12 selected

---

## 18\. Explaining this architecture during the interview

If the interviewer asks why we chose a hybrid search approach, the central explanation is\:

> The dataset contains many companies with identical registered names and overlapping former names. Therefore, fuzzy similarity alone cannot reliably determine legal identity. I designed a hybrid search engine where deterministic rules handle exact identifiers, normalized names and ranking precedence, while Fuse.js handles spelling variations. CIN remains the unique identifier throughout the application. Since the dataset contains only 600 records, the entire search system runs client-side without unnecessary backend infrastructure.

That explanation demonstrates architectural reasoning, understanding of the dataset, awareness of business risks and the ability to balance engineering decisions against time constraints.

**My recommendation is to approve this architecture.** It is small enough to build and explain within the assessment constraints, while solving the actual company-discovery problem rather than merely demonstrating a fuzzy-search library.

The thresholds, ranking rules and query limits remain proposals until validated against our tests. No application code has been implemented, and no original dataset values have been changed.

## Prompt:
29/12/2026, 20:38:04

# Response annotations:

<response-annotations>
[{"id":"ba5238fb-10fa-41d8-9bc0-761257f7c285","text":"Proposed modular folder structure\n filesure-company-search/\n\n src/\n\n data/\n\ncompanies.csv\n\nloadCompanies.js\n\n\n search/\n\nnormalize.js\n\nsearchEngine.js\n\ncinSearch.js\n\nfilters.js\n\nsearchEngine.test.js\n\n\n components/\n\nSearchBar.jsx\n\nFilters.jsx\n\nCompanyCard.jsx\n\nSearchResults.jsx\n\nEmptyState.jsx\n\n\n styles/\n\nglobal.css\n\n\n App.jsx\n\n main.jsx\n\n\nindex.html\n\npackage.json\n\npackage-lock.json\n\nvite.config.js\n\nREADME.md\n\n.gitignore","source":{"bodyOffsets":{"startOffset":4712,"endOffset":5077},"messageId":"c5370b02-bd10-48df-811c-3cc2d4d48b79","startOffset":4712,"endOffset":5077}}]
</response-annotations>

## My request:
i am satisfied with the hybrid search model, give me a zip file with all the code and all the csv files already written. I want the zip file in the proposed modular folder structure and will continue in vs code after this.

## Response:
29/12/2026, 20:38:31 · gpt-6-2-thinking

I’ll package the React/Vite project in the agreed folder structure, include the original CSV, and add the hybrid search engine, interface, tests and setup instructions. I’ll also check what can be verified locally before handing you the ZIP.

The project files and original CSV are in place. I’m adding the regression tests now. The npm registry is unreachable from this environment, so I can check the source and dataset locally but cannot yet verify the full Vite build or Fuse.js test suite.

> **Inspecting CSV and Node Environment**
>
>
> **Built and tested a fuzzy company search interface using CSV data and Fuse.js**
>
> 
>
> **Testing and Verifying Search Engine**
>
>
> **Refining search matching**
>
> I’m tightening generic-token thresholds and checking fuzzy matching for distinctive names, short misspellings, ranking, and long queries. I’m also verifying the dataset patterns, package compatibility, and TypeScript build without adding unnecessary dependencies.
>
> **Refined search matching**
>
> 
>
> **Fixing company search thresholds and fuzzy matching**
>
>
> **Tested search engine and fixed fuzzy matching thresholds**
>
> 
>
> Worked for 6m 4s

## Download the FileSure project

**filesure-company-search.zip**

37 KB · Source code, original CSV, tests and documentation

ZIP integrity verified

[Download project ZIP]

## 1\. Included folder structure

The project follows our approved modular architecture.

```text
filesure-company-search/
│
├── src/
│   ├── data/
│   │   ├── companies.csv
│   │   └── loadCompanies.js
│   │
│   ├── search/
│   │   ├── normalize.js
│   │   ├── searchEngine.js
│   │   ├── cinSearch.js
│   │   ├── filters.js
│   │   └── searchEngine.test.js
│   │
│   ├── components/
│   │   ├── SearchBar.jsx
│   │   ├── Filters.jsx
│   │   ├── CompanyCard.jsx
│   │   ├── SearchResults.jsx
│   │   └── EmptyState.jsx
│   │
│   ├── styles/
│   │   └── global.css
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── .gitignore
```

The original CSV containing all 600 company records is included and has been verified to be byte-for-byte identical to your uploaded dataset.

## 2\. Features implemented

## 3\. How to run it in VS Code

**Step 1\:** Download and extract the ZIP file.

**Step 2\:** Open VS Code and select **File → Open Folder → filesure-company-search**\.

**Step 3\:** Open the integrated terminal using `Ctrl + J`\.

**Step 4\:** Check that Node.js and npm are installed.

```bash
node -v
npm -v
```

Node.js 22 LTS is recommended.

**Step 5\:** Install the required dependencies.

```bash
npm install
```

This will also generate `package-lock.json`\.

**Step 6\:** Start the development server.

```bash
npm run dev
```

Open the URL displayed in the terminal, normally\:

[localhost](http://localhost:5173/?utm_source=chatgpt.com)

## 4\. Verification status

| Check | Status |
|--------|--------|
| Original CSV integrity | Passed |
| All 600 records preserved | Passed |
| All 600 exact CIN lookups | Passed |
| Deterministic current-name retrieval | Passed |
| Deterministic former-name retrieval | Passed |
| CIN typo suggestions | Passed |
| Combined filters | Passed |
| JavaScript and JSX syntax | Passed |
| Full Fuse.js integration tests | Pending local verification |
| Production build | Pending local verification |
| Browser rendering | Pending local verification |

**Important\:** The npm registry was inaccessible in my environment. Consequently, I could not install the dependencies, generate the lockfile or execute the complete integration test suite. The deterministic search logic was tested separately using the actual dataset with Fuse disabled.

## 5\. Testing and building

Once the dependencies are installed, run the included automated tests\:

```bash
npm test
```

The test suite includes our 34 representative acceptance cases and additional exhaustive tests.

To generate the production build\:

```bash
npm run build
```

To preview the production build\:

```bash
npm run preview
```

## 6\. Recommended first searches

| Search input | Feature to verify |
|--------|--------|
| `Kaveriya Trading Private Limited` | Identical registered names |
| `Kaveriya Tradng` | Typo tolerance |
| `Kaveriya Trading Pvt Ltd` | Abbreviation normalization |
| `Lotusfield Healthcare` | Overlapping current and former names |
| `Everline Foods Pvt Ltd` | Former-name discovery |
| `U63241UP2023PTC100000` | Exact CIN lookup |
| `U63241UP2023PTC100001` | Safe CIN suggestions |
| `zzzxqv987` | No-results experience |

The README also contains Vercel deployment instructions and a checklist for the mandatory demonstration video, AI chat exports and submission.

**Your next step is to open the project in VS Code, run `npm install` and `npm run dev`, then verify the application locally before making further improvements.**

[Download the complete FileSure project ZIP](sandbox:/mnt/data/filesure-company-search.zip)

- `filesure-company-search.zip`



---
Powered by [ChatGPT Exporter](https://www.chatgptexporter.com)