/**
 * Former Quezon City officials with documented cases in the public record.
 * Inclusion rule: a court decision (Sandiganbayan/Supreme Court) or an
 * Ombudsman order must be on record and cited. Pending allegations without
 * a court/Ombudsman action are excluded. Acquittals are shown alongside
 * convictions. Amounts and penalties are as stated in the cited decisions
 * and reputable reports of them — never estimated.
 */
export interface FormerOfficialCase {
  title: string;
  courtOrBody: string;
  dateLabel: string;
  outcome: string;
  summary: string;
  plainTl: string;
  sources: Array<{ label: string; url: string }>;
}

export interface FormerOfficial {
  name: string;
  formerOffice: string;
  cases: FormerOfficialCase[];
}

export const FORMER_OFFICIALS: FormerOfficial[] = [
  {
    name: 'Herbert Bautista',
    formerOffice: 'City Mayor, 2010–2019 (three terms)',
    cases: [
      {
        title: 'Graft — Online Occupational Permitting and Tracking System (OOPTS), ₱32.108 million',
        courtOrBody: 'Sandiganbayan',
        dateLabel: 'Convicted 20 Jan 2025; motion for reconsideration denied Apr 2025 (reported)',
        outcome: 'Guilty — 6 to 10 years imprisonment; perpetual disqualification from public office',
        summary:
          'The Sandiganbayan found Bautista and former City Administrator Aldrin Cuña guilty of violating Section 3(e) of RA 3019 over the ₱32.108M Geodata Solutions contract. The court found payment was facilitated before complete delivery, the system was not functional/accessible online as required, and there was no specific appropriation ordinance for the project. No fine/civil liability was ordered against them in this case because the ₱32M was received by the private firm, which was not a party.',
        plainTl:
          'Sa simpleng salita: binayaran ang ₱32M na sistema kahit hindi pa kumpleto at hindi magamit online. Nakita ng korte na pinaboran nito ang contractor — guilty sa graft.',
        sources: [
          {
            label: 'GMA News Online, 20 Jan 2025',
            url: 'https://www.gmanetwork.com/news/topstories/content/933430/ex-qc-mayor-herbert-bautista-aide-convicted-of-graft/story',
          },
          {
            label: 'PNA, 20 Jan 2025',
            url: 'https://www.pna.gov.ph/articles/1242132',
          },
        ],
      },
      {
        title: 'Graft — Solar power / waterproofing, Civic Center Building F, ₱25.342 million',
        courtOrBody: 'Sandiganbayan Third Division',
        dateLabel: 'Acquitted 12 Dec 2025 (reported)',
        outcome: 'Acquitted — prosecution failed to prove guilt beyond reasonable doubt; hold-departure order lifted',
        summary:
          'In the separate Cygnet Energy solar/waterproofing case, the Sandiganbayan cleared Bautista, ruling the prosecution failed to prove guilt beyond reasonable doubt. (His co-accused, former administrator Aldrin Cuña, was convicted in this solar case — see his entry.)',
        plainTl:
          'Sa simpleng salita: sa kasong solar na ito, pinawalang-sala si Bautista dahil hindi napatunayan ng prosecution ang guilt beyond reasonable doubt.',
        sources: [
          {
            label: 'Inquirer.net, 12 Dec 2025',
            url: 'https://newsinfo.inquirer.net/2154168/sandiganbayan-clears-former-qc-mayor-herbert-bautista-of-graft',
          },
        ],
      },
    ],
  },
  {
    name: 'Aldrin Cuña',
    formerOffice: 'City Administrator (under Mayor Bautista)',
    cases: [
      {
        title: 'Graft — OOPTS ₱32.108M (same case as Bautista)',
        courtOrBody: 'Sandiganbayan',
        dateLabel: 'Convicted 20 Jan 2025',
        outcome: 'Guilty — 6 to 10 years imprisonment; perpetual disqualification from public office',
        summary:
          'Convicted jointly with Bautista over the Geodata OOPTS contract: payment facilitated before complete delivery of a non-functional system, without a specific appropriation ordinance.',
        plainTl:
          'Sa simpleng salita: kasama siya sa hatol sa ₱32M system na binayaran kahit hindi kumpleto.',
        sources: [
          {
            label: 'PNA, 20 Jan 2025',
            url: 'https://www.pna.gov.ph/articles/1242132',
          },
        ],
      },
      {
        title: 'Graft — Solar power / waterproofing, ₱25.342M (Cygnet)',
        courtOrBody: 'Sandiganbayan Third Division',
        dateLabel: 'Convicted Dec 2025 (reported)',
        outcome: 'Guilty — 6 to 8 years imprisonment (reported); provisional liberty subject to doubled cash bond',
        summary:
          'In the Cygnet solar/waterproofing case where Bautista was acquitted, Cuña was found guilty and sentenced to 6 to 8 years, without civil liability per reports. The court granted provisional liberty and ordered his ₱90,000 bond doubled.',
        plainTl:
          'Sa simpleng salita: sa solar case, si Cuña ang nahatulan (6–8 taon), habang napawalang-sala si Bautista.',
        sources: [
          {
            label: 'Inquirer.net, 12 Dec 2025',
            url: 'https://newsinfo.inquirer.net/2154168/sandiganbayan-clears-former-qc-mayor-herbert-bautista-of-graft',
          },
        ],
      },
    ],
  },
  {
    name: 'Dante Manzano De Guzman',
    formerOffice: 'City Councilor, District III (2007–2010; three terms 2001–2010 per court stipulation)',
    cases: [
      {
        title: 'Graft (4 counts) — Undistributed relief supplies, ₱6,411,261.01',
        courtOrBody: 'Sandiganbayan (2024), affirmed by Supreme Court First Division (G.R. Nos. 274863 & 275057-59, 2 Jul 2025)',
        dateLabel: 'SC affirmation published Oct 2025',
        outcome:
          'Guilty beyond reasonable doubt — 6 years 1 month to 8 years per count (4 counts); perpetual disqualification; pay QC ₱6,411,261.01 + 6% annual interest. Acquitted on falsification/malversation counts.',
        summary:
          'Supplies (141 tents, 1,177 kiddie raincoats/rainboots, food and sports equipment, 2008–2009) were delivered to De Guzman’s office and paid for, but never distributed to District III beneficiaries and could no longer be accounted for. The SC sustained the Sandiganbayan’s finding of gross inexcusable negligence causing undue injury of ₱6,411,261.01, and rejected the forgery defense for lack of proof.',
        plainTl:
          'Sa simpleng salita: binili ng ₱6.4M na gamit pang-distribusyon, tinanggap ng opisina niya, pero hindi naipamigay at hindi na mahanap. Hinatulan ng graft — kinumpirma ng Supreme Court.',
        sources: [
          {
            label: 'Supreme Court press release, 10 Oct 2025',
            url: 'https://sc.judiciary.gov.ph/sc-upholds-graft-conviction-of-former-quezon-city-councilor-over-php-6-million-ghost-projects',
          },
          {
            label: 'SC E-Library decision (G.R. Nos. 274863 & 275057-59)',
            url: 'https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/1/69968',
          },
        ],
      },
      {
        title: 'Malversation + graft (32 counts) — Ghost employees, 2009–2010',
        courtOrBody: 'Sandiganbayan Fifth Division (SB-22-CRM-0006 to 0037)',
        dateLabel: 'Decision 12 Aug 2025 (reported)',
        outcome:
          'Guilty — up to 10 years per malversation count (16) and up to 8 years per graft count (16); perpetual disqualification; forfeiture of retirement/gratuity benefits; ₱361,500 civil liability',
        summary:
          'The court convicted De Guzman over a systematic payroll scheme for ghost field coordinators/street sweepers (2009–2010), ordering perpetual disqualification, forfeiture of retirement/gratuity benefits, and ₱361,500 indemnity to QC.',
        plainTl:
          'Sa simpleng salita: may payroll scheme ng “ghost employees” — mga pangalang sumasahod pero hindi naman nagtatrabaho ayon sa korte. Hinatulan siya sa 32 counts.',
        sources: [
          {
            label: 'PNA, 13 Aug 2025 (Sandiganbayan decision)',
            url: 'https://www.pna.gov.ph/articles/1256506',
          },
        ],
      },
    ],
  },
  {
    name: 'Roderick Paulate',
    formerOffice: 'City Councilor (ghost job-contractor case, 2010 transactions)',
    cases: [
      {
        title: 'Graft + falsification (9 counts) — Fictitious job contractors, ₱1.109M payrolls',
        courtOrBody: 'Sandiganbayan Seventh Division',
        dateLabel: 'Convicted 25 Nov 2022; MR denied 23 Jan 2023',
        outcome:
          'Guilty — graft 6 to 8 years; falsification 6 months to 6 years each count + ₱10,000 fine each; indemnify ₱1.109M + 6% interest (jointly with driver/liaison Vicente Bajamunde on graft)',
        summary:
          'The court found 30 job contractors (Jul–Nov 2010) fictitious — no birth/NBI records, could not be located, no daily time records — while Paulate recommended them, certified 40-hour weeks, and signed payrolls totaling ₱1.109M. The Sandiganbayan denied reconsideration in Jan 2023, finding no new material arguments.',
        plainTl:
          'Sa simpleng salita: 30 “empleyado” sa payroll na hindi mahanap at walang record — hinatulan siya ng graft at falsification.',
        sources: [
          {
            label: 'ABS-CBN News, 2 Dec 2022',
            url: 'https://www.abs-cbn.com/news/12/02/22/roderick-paulate-found-guilty-of-graft-falsification',
          },
          {
            label: 'Philstar, 27 Jan 2023 (MR denied)',
            url: 'https://www.philstar.com/nation/2023/01/27/2240483/sandigan-upholds-paulate-conviction',
          },
        ],
      },
    ],
  },
  {
    name: 'Alfredo Macapugay',
    formerOffice: 'City Engineer (Manor Hotel fire case)',
    cases: [
      {
        title: 'Graft (RA 3019) — Neglect of fire-marshal closure recommendation, Manor Hotel fire (2001)',
        courtOrBody: 'Sandiganbayan Seventh Division',
        dateLabel: 'Convicted Mar 2019 (reported)',
        outcome: 'Guilty — 18 to 30 years imprisonment (with co-accused former officials)',
        summary:
          'Macapugay (former city engineer) and Romeo Montallana (former acting chief, electrical division), with three other city electrical-division officials, were convicted after neglecting the fire marshal’s report that Manor Hotel operated without a business permit and was recommended for closure in 1999 for National Fire/Building Code violations. The 2001 fire killed 74 people.',
        plainTl:
          'Sa simpleng salita: may report ang fire marshal na isara ang hotel dahil delikado, pero hindi sinunod — tapos nasunog ito noong 2001 at 74 ang namatay. Hinatulan sila ng graft.',
        sources: [
          {
            label: 'Rappler, 31 Mar 2019',
            url: 'https://www.rappler.com/philippines/227103-sandiganbayan-convicts-former-quezon-city-officials-2001-manor-hotel-fire',
          },
        ],
      },
    ],
  },
  {
    name: 'Ronald Noga Tagle & Richelle Ann Formanes Santillan',
    formerOffice:
      'Punong Barangay & Barangay Treasurer, Quirino 3-B (Claro) — PB incumbent under Ombudsman preventive suspension (Oct 2026); listed here because the Ombudsman order is a documented public record (see also the Claro barangay profile)',
    cases: [
      {
        title: 'Ombudsman preventive suspension — ₱22.28M unsettled COA disallowances, alleged ghost projects',
        courtOrBody: 'Office of the Ombudsman',
        dateLabel: 'Preventive suspension ordered Oct 2026 (up to 6 months, without pay); MR filed 30 Oct 2026 (reported)',
        outcome:
          'Preventive suspension (not a conviction) — administrative charges for grave misconduct and gross neglect of duty, pending resolution',
        summary:
          'The Ombudsman preventively suspended Tagle and Santillan based on COA audits (2017–2023) that issued Audit Observation Memoranda and Notices of Disallowance for undocumented disbursements. Reported figures: ₱22.71M released without required disbursement vouchers (2018–2023), reduced on appeal to ₱22.28M unsettled; ~₱1.4M in 2017–2018 procurement lacked complete documents; the order alleges barangay savings were withdrawn for non-existent projects. Reports say the officials filed a motion for reconsideration and state they submitted counter-affidavits within the period — filing an MR does not by itself lift the order. Preventive suspension is not a penalty and guilt is not finally decided.',
        plainTl:
          'Sa simpleng salita: pinahinto muna sila sa trabaho hanggang 6 na buwan habang dinidinig ang kaso. Hindi pa ito hatol na guilty. Ang nakita ng COA: ₱22.28M na gastos na kulang ang dokumento at hindi pa naaayos.',
        sources: [
          {
            label: 'Office of the Ombudsman press release, 30 Oct 2026',
            url: 'https://www.ombudsman.gov.ph/?p=135085',
          },
          {
            label: 'Inquirer.net, 30 Oct 2026 (Ombudsman order)',
            url: 'https://newsinfo.inquirer.net/2333180/ombudsman-suspends-2-qc-barangay-execs-for-undocumented-transactions',
          },
          {
            label: 'GMA News Online, 30 Oct 2026',
            url: 'https://www.gmanetwork.com/news/topstories/nation/1007733/ombudsman-suspends-2-qc-brgy-execs-over-p22-28m-unsettled-disallowances-ghost-projects/story/',
          },
        ],
      },
    ],
  },
  {
    name: 'Fermin B. Bilaos',
    formerOffice: 'Barangay Captain, Bagong Pag-asa (convicted; former official)',
    cases: [
      {
        title: 'Graft (RA 3019 Sec. 3(e)) — Private security business operated inside barangay hall',
        courtOrBody: 'RTC Quezon City Branch 98 (2018), affirmed with modified penalty by Sandiganbayan First Division (SB-18-A/R-0016, 15 Mar 2019)',
        dateLabel: 'Sandiganbayan affirmation 15 Mar 2019',
        outcome:
          'Guilty — 6 years 1 month to 10 years imprisonment + perpetual disqualification from public office (penalty modified on appeal from RTC 2y1m–4y6m). Co-accused barangay officials acquitted.',
        summary:
          'The courts found Bilaos, then Barangay Captain of Bagong Pag-asa, allowed a private security agency (Pistoleros) to hold office and operate inside the barangay hall — government property built with public funds — causing undue injury to the barangay government. The Sandiganbayan affirmed the RTC conviction, modifying the penalty to the RA 3019 range (6y1m–10y) with perpetual disqualification. The current Bagong Pag-asa PB is a different, incumbent official; this entry concerns the former captain only.',
        plainTl:
          'Sa simpleng salita: hinatulan siya dahil pinahintulutan ang pribadong security business na mag-operate sa loob ng barangay hall. 6–10 taong kulong ang hatol ng Sandiganbayan.',
        sources: [
          {
            label: 'Sandiganbayan decision SB-18-A/R-0016 (15 Mar 2019)',
            url: 'https://sb.judiciary.gov.ph/wp-content/uploads/2024/08/114_SB18AR0016-DECISION-PROM-ON-3.15.2019.pdf',
          },
        ],
      },
    ],
  },
  {
    name: 'Nenita Valdez',
    formerOffice: 'Former Punong Barangay, Mariblo',
    cases: [
      {
        title: 'Ombudsman preventive suspension — SAP Tranche 1 anomalies (2020)',
        courtOrBody: 'Office of the Ombudsman (on DILG complaint)',
        dateLabel: 'Preventive suspension order Sep 2020 (6 months)',
        outcome:
          'Preventive suspension (not a conviction) — among 89 PBs nationwide suspended over SAP Tranche 1 anomalies; charges include serious dishonesty/grave misconduct',
        summary:
          'Named in the DILG/PNA lists of 89 punong barangays preventively suspended for six months in Sep 2020 over Social Amelioration Program Tranche 1 anomalies. Preventive suspension pending administrative resolution is not a final finding of guilt.',
        plainTl:
          'Sa simpleng salita: pinahinto siya ng 6 na buwan noong 2020 habang iniimbestigahan ang ayuda (SAP). Preventive lang ito, hindi hatol.',
        sources: [
          {
            label: 'DILG news release, 12 Sep 2020',
            url: 'https://dilg.gov.ph/news/DILG-89-Punong-Barangays-nationwide-suspended-over-SAP-Tranche-1-anomalies/NC-2020-1307',
          },
          {
            label: 'PNA, 13 Sep 2020',
            url: 'https://www.pna.gov.ph/articles/1115277',
          },
        ],
      },
    ],
  },
  {
    name: 'Ana Liza Rosero',
    formerOffice: 'Former Punong Barangay, Teacher’s Village West',
    cases: [
      {
        title: 'Ombudsman preventive suspension — SAP Tranche 1 anomalies (2020)',
        courtOrBody: 'Office of the Ombudsman (on DILG complaint)',
        dateLabel: 'Preventive suspension order Sep 2020 (6 months)',
        outcome:
          'Preventive suspension (not a conviction) — among 89 PBs nationwide suspended over SAP Tranche 1 anomalies',
        summary:
          'Named in the DILG/PNA lists of 89 punong barangays preventively suspended for six months in Sep 2020 over SAP Tranche 1 anomalies. Preventive suspension pending administrative resolution is not a final finding of guilt.',
        plainTl:
          'Sa simpleng salita: pinahinto siya ng 6 na buwan noong 2020 habang iniimbestigahan ang ayuda (SAP). Preventive lang ito, hindi hatol.',
        sources: [
          {
            label: 'DILG news release, 12 Sep 2020',
            url: 'https://dilg.gov.ph/news/DILG-89-Punong-Barangays-nationwide-suspended-over-SAP-Tranche-1-anomalies/NC-2020-1307',
          },
          {
            label: 'PNA, 13 Sep 2020',
            url: 'https://www.pna.gov.ph/articles/1115277',
          },
        ],
      },
    ],
  },
  {
    name: 'Ritchie Poblacion',
    formerOffice: 'Former Punong Barangay, Quirino 2-B',
    cases: [
      {
        title: 'Ombudsman preventive suspension — SAP Tranche 1 anomalies (2020)',
        courtOrBody: 'Office of the Ombudsman (on DILG complaint)',
        dateLabel: 'Preventive suspension order Sep 2020 (6 months)',
        outcome:
          'Preventive suspension (not a conviction) — among 89 PBs nationwide suspended over SAP Tranche 1 anomalies',
        summary:
          'Named in the DILG/PNA lists of 89 punong barangays preventively suspended for six months in Sep 2020 over SAP Tranche 1 anomalies. Preventive suspension pending administrative resolution is not a final finding of guilt.',
        plainTl:
          'Sa simpleng salita: pinahinto siya ng 6 na buwan noong 2020 habang iniimbestigahan ang ayuda (SAP). Preventive lang ito, hindi hatol.',
        sources: [
          {
            label: 'DILG news release, 12 Sep 2020',
            url: 'https://dilg.gov.ph/news/DILG-89-Punong-Barangays-nationwide-suspended-over-SAP-Tranche-1-anomalies/NC-2020-1307',
          },
          {
            label: 'PNA, 13 Sep 2020',
            url: 'https://www.pna.gov.ph/articles/1115277',
          },
        ],
      },
    ],
  },
];
