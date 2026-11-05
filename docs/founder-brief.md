# BeyondCampus · Ireland pilot brief

**Working name** BeyondCampus  
**Tagline** Your next opportunity starts here.  
**Research date** 5 November 2026

## Founding decision

Launch an English-language pilot for people studying or living in Ireland who are comparing an Irish support scheme with an opportunity abroad. Begin with verified pathways across the ten categories and deepen the three that pilot users act on most. Let anyone browse, read eligibility and reach the official application route for free. An optional account pays its way in convenience when someone returns to a shortlist or deadline.

Give a learner enough information to choose their next action. A SUSI applicant has to check residence, nationality or immigration status, financial and course criteria. A student considering a semester abroad may need their institution's international office. Someone planning summer work in the US needs the designated sponsor route. One card format should make those three journeys distinguishable before the learner invests time. [SUSI eligibility](https://www.susi.ie/eligibility-criteria/) · [European Youth Portal guidance for Ireland](https://youth.europa.eu/go-abroad/studying/ie/abroad_en) · [BridgeUSA Summer Work Travel](https://j1visa.state.gov/programs/summer-work-travel/)

## Market evidence and open questions

The HEA recorded 278,880 enrolments across its publicly funded institutions in 2024/25, including 44,535 non-Irish-domiciled enrolments. The median student age was 23. SOLAS separately reported 229,000 unique further education and training learners in its provisional 2024 figures. The populations, years and counting methods differ. Size each pilot channel separately, and distinguish domicile from citizenship when interpreting demand. [HEA Key Facts & Figures](https://hea.ie/statistics/data-for-download-and-visualisations/key-facts-figures-report/) · [SOLAS FET participation](https://www.solas.ie/solas-reports-record-numbers-of-further-education-and-training-places-taken-up-in-2024/)

Eurodesk gathered 7,144 online responses from people aged 13–35 in 36 European countries. Respondents described information gaps, financial barriers and administrative obstacles to going abroad. This supports testing an information service. Irish learners' willingness to switch, return or recommend BeyondCampus still requires direct observation. [Eurodesk Youth Information Survey 2025](https://eurodesk.eu/our-work/eurodesk-youth-information-survey-2/)

| Existing service | What a learner can already do | Consequence for the pilot |
|---|---|---|
| [Eurodesk Opportunity Finder](https://programmes.eurodesk.eu/en) | Explore verified international learning, work and volunteering options and filter by age, residence and destination. | Test whether Irish funding context, participant costs and the person responsible for the next step improve decisions. |
| [European Youth Portal](https://youth.europa.eu/about-us_en) | Explore EU initiatives, work, study, volunteering and exchanges with country-level guidance. | Link to its authoritative programmes and live calls. Help learners compare them with Irish alternatives. |
| [Qualifax](https://www.qualifax.ie/) | Search Irish education and training, save courses and consult admissions tools and dates. | Make courses comparable with grants, work and overseas experience. Refer detailed course research to Qualifax and providers. |
| [gradireland](https://gradireland.com/graduate-programmes) | Search graduate programmes and explore employer routes. | Curate high-value public and international entry routes. Limit routine job-board duplication. |

**Value proposition to test** “Find out who accepts your application, what costs you may face and when to act, with the provider's evidence beside the answer.” The catalogue's defensible asset would be the editorial history of reliable, comparable records and corrections.

## Product requirements and priorities

| Priority | User story | Acceptance condition |
|---|---|---|
| P0 · Discover | I can find opportunities even if I have no college affiliation. | Guest search covers ten named categories. Destination, age, level, subject, funding, type and deadline can be combined and cleared. Empty results explain how to widen the search. |
| P0 · Decide | I can compare options and find out who accepts my application. | Each record shows provider, criteria, funding or costs, application route, instructions, official destination and last review. Two shortlisted records can be compared using the same fields. |
| P0 · Check | I can see which requirements I satisfy and which need checking. | Entering age or stage produces an explanation limited to known criteria. Citizenship, course recognition and income conditions remain explicit where the profile cannot resolve them. Users reach the provider's final decision or checker. |
| P0 · Return | I can revisit a shortlist, find related options and remember a real deadline. | Saved records are user-owned. Recommendation reasons are understandable. Undated programmes explain how to find local dates. Every reminder names its delivery method. |
| P0 · Maintain | An editor can add, correct, verify and withdraw an opportunity. | Only authorised editors can change shared content. Changing a link, criteria, amount or window requires review. Accidental expiry and repeat saves can be tested. |
| P1 · Operate | Staff can manage a growing catalogue and users can report bad facts. | Add a review queue, correction tracking, restore drills and alert-delivery monitoring before scaling referrals. |
| P2 · Expand | Partners can suggest changes and learners can pay for extra planning tools. | Editorial approval precedes publication. Only test paid features once enough learners return voluntarily. |

**Journey and screens.** Home or shared detail link → explore and filter → read a detail page → check criteria → open the provider or save → return to saved items and deadlines. Account settings explain personalisation, deletion and privacy. The editorial dashboard is a separate protected surface.

**Design system.** Use a prominent programme title with the provider immediately under it. Keep funding, destination, deadline and route in the same order across cards and saved views. Use plain labels such as “Apply through your university” and “Dates set by each host”. Pair colour with text for every status. Preserve visible keyboard focus, labelled controls, readable line lengths, useful empty states and single-column reading on small screens. The working name needs a clearance and domain check before paid promotion.

**Information design.** Give each programme a stable ID. Store a particular call's dates, time zone, status and application destination separately when multiple cohorts exist. Distinguish residence, nationality and destination. Keep amount, currency, unit, covered items and applicant costs together. Separate application status from editorial freshness. An evergreen programme with a checked source and a variable host deadline can be verified without implying enrolment is open.

## Editorial operations

Assign an editor to each source. Before publishing, capture the precise programme or call, official destination, evidence for the funding and criteria, cutoff with its time zone if published, and the review date. When applications run through a sponsor or university, link to the official route or contact instructions and label that action accurately. Record a missing amount or date explicitly.

As a pilot service level, recheck dated calls weekly and again 48 hours before closing, and check evergreen records every 30 days. Mark stale content for review. If the provider removes an application page, suppress the apply action until an editor finds the official replacement. Prioritise corrections to dates and funding within one working day. The editor owns this workload and can reduce coverage if the review queue grows.

## First 90 days

| When | Owner | Work and decision |
|---|---|---|
| Weeks 1–2 | Founder + editor | Conduct 12 interviews with adult further education, undergraduate, international and early-career participants. Ask each to reconstruct the last opportunity they considered, the sites they opened, their costs and the point where they stopped. Invite separate, safeguarded research for 16–17-year-olds after a privacy review. |
| Weeks 2–4 | Product lead | Run eight moderated mobile tasks. Counterbalance task order across BeyondCampus and participants' usual sources. Ask each to identify who receives the application and one real funding constraint. Target six of eight correct on both within three minutes. Revise labels or coverage after a miss. |
| Weeks 4–8 | Editor + founder | Pilot with three willing community channels and recruit 50 volunteers. Measure voluntary saves or outward visits, search failures and wrong-route reports. Bring the three most-used categories to at least five independently reviewed, actionable records each. |
| Weeks 8–12 | Founder | Interview five institutional budget holders, offer two time-bounded paid pilots and track review costs. Scale outreach only once an editor can sustain the catalogue and learners complete the core task. Assess the second market after two reliable review cycles. |

These targets apply to the proposed pilot. Count the proportion of moderated learners who correctly identify the route and a material eligibility or cost constraint. Track median time to a defensible choice, share of published records inside the review interval, broken application destinations and editor minutes per recheck. With appropriate consent or anonymous aggregate counts, monitor official-application visits per detail view. A link click records a referral. Ask a separately consenting cohort about actual submissions four weeks later.

## Distribution and revenue

- **Search.** Give every programme one descriptive, crawlable canonical URL. Show the provider, cohort and status in page text. Maintain an XML sitemap, connect the founder's verified domain to Search Console and inspect several pages after launch. Archive completed rounds with an accurate closed label. Publish an indexable destination or category page only when its records justify it. [Google Search Central starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- **Social.** For four weeks, publish one short source-backed comparison and one deadline or funding explainer per week on the two channels learners name most in interviews. Each item points to a dated record. Compare referral-to-provider activity against editing time before increasing frequency.
- **Ambassadors.** Recruit six adult pilot participants across further education, an international society and a youth group. Give each a fixed stipend for a supervised discovery session and an error report. Disclose their affiliation. Use opt-in forms for feedback. Keep participant lists under the founder's control and avoid per-sign-up incentives.
- **Prospective partners.** Ask a City of Dublin ETB guidance team, a youth information centre and an international student society to observe one pilot session. Ask Léargas for a route-accuracy review of a youth or vocational exchange record. Invite the source owner to correct a factual error without granting commercial editorial control. Outreach and agreements remain future work. [ETB directory](https://www.etbi.ie/etbs/directory-of-etbs/) · [Léargas remit](https://www.leargas.ie/about-us/)
- **Revenue.** Test a paid adviser package for a tailored, embeddable shortlist and staff onboarding. Keep the public catalogue, eligibility information and provider links free. Offer separately labelled “Advertisement” placements with flat fees, age-appropriate content and a published conflict policy. Keep organic ranking independent. Consider an optional application planner only if people request recurring organisational help. Prohibit sale of personal data.
- **Economics.** Use an illustrative institutional pilot price of €150 per month. With €40 monthly direct support cost per account and €1,100 monthly fixed editorial and operating costs, ten paying accounts would cover that illustrative fixed cost before taxes, founder pay and acquisition costs. Replace each assumption with measured time, actual costs and buyer commitment. Explore Local Enterprise Office feasibility support with an adviser before incurring relevant expenses. Eligibility and approval depend on the business and local office. [LEO feasibility support](https://www.localenterprise.ie/portal/discover-business-supports/financial-supports/feasibility-grant/)
- **Expansion.** Rank candidate markets by recurring learner requests, accessible official sources, common programme overlap, a local-language editor and the cost of each verification cycle. Pilot one additional origin country at a time. Localise eligibility rules, language, currency, date formats and cutoff zones. Set a launch threshold of 20 locally reviewed records and ten moderated users in that market.

## Before inviting the public

1. **Editorial.** Recheck each official source and its application destination. Distinguish individual opportunities from umbrella programmes. Exercise expired, upcoming, undated and stale cases. Establish a monitored correction channel.
2. **Privacy.** Identify the controller and contact point, purposes and legal basis, processors, transfers, retention periods and rights procedure. Minimise profile fields. Make browsing possible without an account. Treat minors' information with child-appropriate defaults and notices. Ireland's age of digital consent is 16 where processing for an online service offered directly to a child relies on consent. Review the actual service for child-data risks, including recommendation profiling, before enabling it for under-18s. [European Commission GDPR principles](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en) · [Irish DPC children's guidance](https://www.dataprotection.ie/sites/default/files/uploads/2021-12/Fundamentals%20for%20a%20Child-Oriented%20Approach%20to%20Data%20Processing_FINAL_EN.pdf) · [DPC digital consent guidance](https://www.dataprotection.ie/sites/default/files/uploads/2023-04/DPC_ChildrensData_ParentalConsent.pdf)
3. **Security and rights.** Exercise sign-in, sign-out, expiry, recovery, deletion, private record access, editor-only writes, malicious external links and repeated failed login attempts on the real deployment. Restore a backup to a separate environment. Confirm account deletion handles saved items and reminders. Publish the retention or deletion period for backups. Review contracts with hosting, identity and messaging providers.
4. **Measurement.** Inventory browser storage and third-party requests. Obtain appropriate prior consent before any non-essential analytics cookies or trackers. Document strictly necessary session storage. Keep marketing opt-in separate from service reminders and provide a withdrawal control. [Irish DPC cookie guidance](https://www.dataprotection.ie/en/dpc-guidance/guidance-cookies-and-other-tracking-technologies)
5. **Accessibility and operations.** Complete guest search, save, eligibility and account journeys with keyboard, screen reader and touch. Check contrast, zoom and focus after opening and dismissing dialogs. Set a named contact for incidents and corrections, with a rollback procedure and budget ceiling.

The founder owns the launch decision. User testing, commercial demand, processor review and partner agreements require real participants or account owners; record the result of each check as it is completed.
