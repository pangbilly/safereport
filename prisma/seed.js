const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SafeReport...");

  // Clear existing data
  await prisma.actionLog.deleteMany();
  await prisma.hazardReport.deleteMany();
  await prisma.siteMember.deleteMany();
  await prisma.site.deleteMany();
  await prisma.user.deleteMany();

  // Users
  const hash = await bcrypt.hash("safereport2026", 10);
  const [admin, safety, supervisor, worker] = await Promise.all([
    prisma.user.create({ data: { name: "Alex Chen", email: "admin@safereport.app", password: hash, role: "ADMIN" } }),
    prisma.user.create({ data: { name: "Sarah Mitchell", email: "safety@safereport.app", password: hash, role: "SAFETY_MANAGER" } }),
    prisma.user.create({ data: { name: "Dave Richards", email: "supervisor@safereport.app", password: hash, role: "SUPERVISOR" } }),
    prisma.user.create({ data: { name: "Tom Briggs", email: "worker@safereport.app", password: hash, role: "WORKER" } }),
  ]);

  // Sites
  const site1 = await prisma.site.create({
    data: {
      name: "Riverside Bridge Remediation",
      code: "RBR-01",
      address: "Riverside Way, Bristol BS1 4RG",
      client: "Network Utilities Ltd",
      contractor: "Meridian Civil Engineering",
      zones: JSON.stringify(["Zone A", "Zone B", "Zone C", "Compound"]),
    },
  });

  const site2 = await prisma.site.create({
    data: {
      name: "City Centre Utilities Upgrade",
      code: "CCU-01",
      address: "High Street, Bristol BS1 2AB",
      client: "Bristol City Council",
      contractor: "Meridian Civil Engineering",
      zones: JSON.stringify(["North Trench", "South Trench", "Compound", "Road Closure"]),
    },
  });

  // Site members
  const users = [admin, safety, supervisor, worker];
  for (const user of users) {
    await prisma.siteMember.create({ data: { userId: user.id, siteId: site1.id, role: user.role } });
    await prisma.siteMember.create({ data: { userId: user.id, siteId: site2.id, role: user.role } });
  }

  // Helper to create a date N weeks ago
  function weeksAgo(n, dayOffset = 0) {
    const d = new Date();
    d.setDate(d.getDate() - (n * 7) + dayOffset);
    return d;
  }

  // Hazard reports — spread across last 12 weeks
  const reports = [
    // Site 1 - various
    { siteId: site1.id, reportedById: worker.id, type: "near_miss", category: "falls", severity: "high", title: "Unsecured scaffold board nearly fell from Level 3", description: "A scaffold board was not properly clipped and shifted when weight applied. Nearly fell 4m to workers below.", zone: "Zone B", locationDetail: "Level 3 scaffold, NW corner", anonymous: false, status: "closed", actionTaken: "All scaffold boards re-inspected and clipped. Toolbox talk issued.", createdAt: weeksAgo(11) },
    { siteId: site1.id, reportedById: supervisor.id, type: "hazard", category: "electrical", severity: "critical", title: "Exposed live cable near excavation edge", description: "Cable found unprotected approximately 30cm from edge of excavation in Zone A.", zone: "Zone A", locationDetail: "East edge of excavation", anonymous: false, status: "action_taken", actionTaken: "Cable isolated and guarded. Electrician notified.", createdAt: weeksAgo(10, 2) },
    { siteId: site1.id, reportedById: null, type: "unsafe_act", category: "ppe", severity: "medium", title: "Worker observed without hard hat near active lift zone", zone: "Zone C", anonymous: true, status: "closed", actionTaken: "Reminder issued at morning briefing. Hard hat compliance rechecked.", createdAt: weeksAgo(10) },
    { siteId: site1.id, reportedById: worker.id, type: "hazard", category: "housekeeping", severity: "low", title: "Debris accumulation blocking emergency egress route", description: "Timber offcuts and spoil blocking the east emergency exit path.", zone: "Compound", anonymous: false, status: "closed", actionTaken: "Area cleared. Skip positioned nearby to prevent recurrence.", createdAt: weeksAgo(9, 1) },
    { siteId: site1.id, reportedById: supervisor.id, type: "near_miss", category: "struck_by", severity: "high", title: "Plant nearly struck worker in exclusion zone", description: "Worker entered exclusion zone while 360 excavator was slewing. Operator did not see worker.", zone: "Zone A", locationDetail: "Excavation area NE corner", anonymous: false, status: "action_taken", actionTaken: "Additional banksman assigned. Exclusion zone re-marked with new barriers.", createdAt: weeksAgo(9) },
    { siteId: site1.id, reportedById: null, type: "unsafe_condition", category: "falls", severity: "medium", title: "Missing edge protection on temporary bridge crossing", zone: "Zone B", anonymous: true, status: "under_review", createdAt: weeksAgo(8, 3) },
    { siteId: site1.id, reportedById: worker.id, type: "hazard", category: "manual_handling", severity: "low", title: "Repeated lifting of heavy precast units without mechanical aid", description: "Team of 3 manually lifting precast kerb units approx 45kg each.", zone: "Zone C", anonymous: false, status: "open", createdAt: weeksAgo(8) },
    { siteId: site1.id, reportedById: safety.id, type: "near_miss", category: "chemical", severity: "medium", title: "Bitumen primer splashed onto operative face - no PPE worn", zone: "Zone A", anonymous: false, status: "action_taken", actionTaken: "First aid applied. COSHH briefing conducted. Eye wash station relocated to point of use.", createdAt: weeksAgo(7, 2) },
    { siteId: site1.id, reportedById: worker.id, type: "unsafe_act", category: "falls", severity: "high", title: "Operative working at height without fall arrest harness", description: "Worker spotted on scaffold at 3.5m without harness. Harness was in site container.", zone: "Zone B", anonymous: false, status: "open", createdAt: weeksAgo(7) },
    { siteId: site1.id, reportedById: null, type: "hazard", category: "fire", severity: "medium", title: "Hot works without valid permit observed near fuel storage", zone: "Compound", anonymous: true, status: "action_required", createdAt: weeksAgo(6, 1) },
    { siteId: site1.id, reportedById: worker.id, type: "near_miss", category: "caught_between", severity: "critical", title: "Operative almost trapped between reversing lorry and concrete barrier", description: "Lorry reversed without banksman. Worker stepped back and narrowly avoided being caught.", zone: "Zone A", anonymous: false, status: "action_taken", actionTaken: "No reversing without banksman rule enforced. Near-miss investigation completed.", createdAt: weeksAgo(6) },
    { siteId: site1.id, reportedById: supervisor.id, type: "unsafe_condition", category: "electrical", severity: "high", title: "Extension lead running through puddle near welfare area", zone: "Compound", locationDetail: "Near welfare cabin entrance", anonymous: false, status: "closed", actionTaken: "Lead replaced. Cable protected and routed overhead. RCD inspection completed.", createdAt: weeksAgo(5, 2) },
    { siteId: site1.id, reportedById: worker.id, type: "hazard", category: "ppe", severity: "low", title: "Hi-vis vests not worn during road closures", zone: "Road Closure", anonymous: false, status: "open", createdAt: weeksAgo(4) },

    // Site 2 - utilities
    { siteId: site2.id, reportedById: worker.id, type: "hazard", category: "electrical", severity: "critical", title: "Uncharted HV cable struck during excavation", description: "Excavator bucket made contact with buried HV cable not shown on service drawings. Cable appears dead but unconfirmed.", zone: "North Trench", locationDetail: "CH 45+200, 1.2m depth", anonymous: false, status: "closed", actionTaken: "Works stopped. DNO notified. Cable confirmed dead. Services survey updated. Safe system of work revised.", createdAt: weeksAgo(10, 1) },
    { siteId: site2.id, reportedById: supervisor.id, type: "near_miss", category: "falls", severity: "high", title: "Unsupported trench collapse narrowly missed operative", description: "Trench walls showed signs of movement. No trench box in place. Operative in trench at time.", zone: "South Trench", anonymous: false, status: "action_taken", actionTaken: "Trench boxes mandatory. Soil investigation completed. Revised excavation methodology issued.", createdAt: weeksAgo(9, 3) },
    { siteId: site2.id, reportedById: null, type: "unsafe_act", category: "ppe", severity: "medium", title: "Sub-contractor workers without site induction observed on live traffic side", zone: "Road Closure", anonymous: true, status: "open", createdAt: weeksAgo(7, 1) },
    { siteId: site2.id, reportedById: worker.id, type: "hazard", category: "housekeeping", severity: "low", title: "Excavated material stockpile too close to trench edge", description: "Spoil heap within 600mm of trench. Risk of material falling back in.", zone: "South Trench", anonymous: false, status: "closed", actionTaken: "Spoil moved back to 1.5m. Method statement updated.", createdAt: weeksAgo(6, 2) },
    { siteId: site2.id, reportedById: supervisor.id, type: "near_miss", category: "struck_by", severity: "high", title: "Traffic cone knocked into works area by passing vehicle", description: "Vehicle clipped cone arrangement at road closure, sending cone into trench area where operatives were working.", zone: "Road Closure", anonymous: false, status: "action_taken", actionTaken: "Additional barriers installed. Traffic management reviewed with local authority.", createdAt: weeksAgo(5, 1) },
    { siteId: site2.id, reportedById: worker.id, type: "hazard", category: "manual_handling", severity: "medium", title: "Pipe sections being manhandled without proper slings or spreader beams", zone: "North Trench", anonymous: false, status: "under_review", createdAt: weeksAgo(4, 2) },
    { siteId: site2.id, reportedById: null, type: "unsafe_condition", category: "falls", severity: "medium", title: "Loose planking over open trench used as pedestrian crossing", zone: "South Trench", anonymous: true, status: "open", createdAt: weeksAgo(3) },
    { siteId: site2.id, reportedById: worker.id, type: "near_miss", category: "chemical", severity: "low", title: "Cement grout splashed during pipe jointing — no face shield", zone: "North Trench", anonymous: false, status: "open", createdAt: weeksAgo(2, 1) },
    { siteId: site2.id, reportedById: supervisor.id, type: "hazard", category: "electrical", severity: "high", title: "Generator in compound running without earth stake", zone: "Compound", anonymous: false, status: "action_required", createdAt: weeksAgo(1, 2) },
    { siteId: site2.id, reportedById: worker.id, type: "unsafe_act", category: "falls", severity: "high", title: "Worker climbing out of trench using pipe rather than ladder", zone: "South Trench", anonymous: false, status: "open", createdAt: weeksAgo(1) },
    { siteId: site1.id, reportedById: worker.id, type: "near_miss", category: "manual_handling", severity: "medium", title: "Beam clamp slipped during lift — load nearly dropped", description: "Clamp attachment point wasn't rated for the beam geometry. Load shifted during lift.", zone: "Zone B", anonymous: false, status: "open", createdAt: weeksAgo(1, 3) },
    { siteId: site1.id, reportedById: null, type: "hazard", category: "ppe", severity: "low", title: "Eye protection not worn during concrete grinding operations", zone: "Zone C", anonymous: true, status: "open", createdAt: weeksAgo(0, 2) },
  ];

  for (const r of reports) {
    const { createdAt, actionTaken, status, ...rest } = r;
    const report = await prisma.hazardReport.create({
      data: {
        ...rest,
        description: rest.description || null,
        locationDetail: rest.locationDetail || null,
        status,
        actionTaken: actionTaken || null,
        closedAt: status === "closed" ? new Date(createdAt.getTime() + 3 * 24 * 60 * 60 * 1000) : null,
        createdAt,
        updatedAt: createdAt,
      },
    });

    // Add action log for closed/action_taken reports
    if (["closed", "action_taken"].includes(status) && actionTaken) {
      await prisma.actionLog.create({
        data: {
          reportId: report.id,
          userId: supervisor.id,
          fromStatus: "open",
          toStatus: status,
          note: "Investigated and corrective action taken.",
          createdAt: new Date(createdAt.getTime() + 2 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  console.log(`✓ Created 2 sites, 4 users, ${reports.length} hazard reports`);
  console.log("\nDemo accounts (password: safereport2026):");
  console.log("  admin@safereport.app   — Admin");
  console.log("  safety@safereport.app  — Safety Manager");
  console.log("  supervisor@safereport.app — Supervisor");
  console.log("  worker@safereport.app  — Worker");
  console.log("\nSite codes:");
  console.log("  RBR-01 — Riverside Bridge Remediation");
  console.log("  CCU-01 — City Centre Utilities Upgrade");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
