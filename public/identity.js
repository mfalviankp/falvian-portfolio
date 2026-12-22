/* Portfolio journey, experience, and owner-confirmed organization details. */
const PROJECT_META = {
  "netradar": {
    "name": "NETRADAR",
    "date": "2026",
    "kind": "Personal project"
  },
  "open5gs": {
    "name": "5G Standalone Lab",
    "date": "2026",
    "kind": "Team project"
  },
  "suricata": {
    "name": "Suricata IDS / IPS",
    "date": "2026",
    "kind": "Academic lab"
  },
  "ospf": {
    "name": "OSPF Multi-area",
    "date": "2026",
    "kind": "Academic lab"
  },
  "qos": {
    "name": "OSPF + PBR / QoS",
    "date": "2026",
    "kind": "Research proposal"
  },
  "anatomy": {
    "name": "AnatoLab",
    "date": "2026",
    "kind": "Course project"
  }
};

PROJECT_META.road_rush = {name: "ROAD RUSH", date: "2026", kind: "Course project"};

PROJECT_META.camperz = {name: "Camperz", date: "2026", kind: "Course project"};

PROJECT_META.mediguard = {name: "MediGuard", date: "2026", kind: "Team project"};

const JOURNEY = [
  {
    "key": "routing",
    "date": "2026",
    "tags": [
      "OSPF",
      "FRRouting"
    ],
    "title": "Understanding data paths",
    "body": "Multi-area OSPF labs, FRRouting configuration, and connectivity verification."
  },
  {
    "key": "security",
    "date": "2026",
    "tags": [
      "Suricata",
      "Packet analysis"
    ],
    "title": "Testing and securing",
    "body": "Working with Suricata rules and tracing alerts and drop actions in logs."
  },
  {
    "key": "systems",
    "date": "2026",
    "tags": [
      "Open5GS",
      "K3s",
      "Unity"
    ],
    "title": "Connecting the components",
    "body": "A team 5G core project and interactive application development in Unity."
  },
  {
    "key": "observability",
    "date": "2026",
    "tags": [
      "FastAPI",
      "React",
      "WebSocket"
    ],
    "title": "Building NETRADAR",
    "body": "Bringing network measurements into a web dashboard with FastAPI, React, and telemetry."
  }
];

const EXPERIENCES = [
  {
    "project": "netradar",
    "tags": [
      "Python",
      "FastAPI",
      "React",
      "TypeScript"
    ],
    "title": "Network observability development",
    "organization": "Personal project · NETRADAR",
    "role": "Application development",
    "points": [
      "Developing collectors and APIs to present local-network information.",
      "Integrating telemetry and UI updates, and verifying frontend builds."
    ]
  },
  {
    "project": "open5gs",
    "tags": [
      "Open5GS",
      "FRRouting",
      "Suricata",
      "Wireshark"
    ],
    "title": "Network implementation and testing",
    "organization": "Academic projects and labs · Brawijaya University",
    "role": "Academic experience",
    "points": [
      "Participating in a team project implementing 5G Standalone.",
      "Studying multi-area routing and Suricata traffic detection and prevention."
    ]
  }
];

const CERTIFICATIONS = [{
  id: "networking-basics",
  title: "Networking Basics",
  issuer: "Cisco Networking Academy",
  year: "2026",
  issued: "21 Dec 2026",
  category: "Networking",
  type: "Certificate of Course Completion",
  description: "Network communication, Ethernet, IPv4 and IPv6 addressing, routing fundamentals, and connectivity troubleshooting.",
  url: "./networking-basics-certificate.pdf"
}];

const ORGANIZATIONS = [
  {
    "id": "hdti",
    "name": "Himpunan Mahasiswa Departemen Teknik Informatika (HMDTIF)",
    "location": "Malang",
    "category": "organization",
    "ongoing": false,
    "period": "Apr 2026 – Dec 2026",
    "role": "Human Resources Development Staff",
    "points": [
      "Plan and deliver training, seminars, and programs to develop Informatics students’ technical and interpersonal skills.",
      "Design educational activities that develop leadership, responsibility, independence, and collaboration.",
      "Coordinate with fellow board members to develop work programs and keep activities aligned with their objectives."
    ]
  },
  {
    "id": "bios",
    "name": "BIOS (Internal Sports and Arts Organization)",
    "location": "Malang",
    "category": "organization",
    "ongoing": false,
    "period": "Mar 2025 – Dec 2025",
    "role": "Esports Staff",
    "points": [
      "Planned and managed activities and internal tournaments to strengthen student connections.",
      "Supported training and skill development for students in the Faculty of Computer Science at Brawijaya University.",
      "Collaborated with fellow board members to support student achievement and talent development in esports."
    ]
  },
  {
    "id": "tekra",
    "name": "TEKRA 2026 (Technology and Creativity Arena)",
    "location": "Malang",
    "category": "committee",
    "ongoing": false,
    "period": "Mar 2026 – Jun 2026",
    "role": "Event Chair",
    "points": [
      "Led and coordinated all divisions in planning and delivering a technology competition.",
      "Oversaw competitions in Software Development, AI & Data, and IoT & Embedded System categories.",
      "Managed decisions, risks, budgets, and the event timeline to keep delivery on schedule."
    ]
  },
  {
    "id": "intrivia",
    "name": "INTRIVIA 2026 (Informatics Introduction Environments Education)",
    "location": "Malang",
    "category": "committee",
    "ongoing": false,
    "period": "May 2026 – Oct 2026",
    "role": "Head of Logistics",
    "points": [
      "Led the division, delegated tasks, and supervised members in managing event logistics and infrastructure.",
      "Coordinated equipment movement, transportation, and asset security across venues.",
      "Handled equipment needs and on-site technical issues to support smooth event operations."
    ]
  },
  {
    "id": "magang-go",
    "name": "MAGANG GO 2026",
    "location": "Malang",
    "category": "committee",
    "ongoing": false,
    "period": "May 2026 – Oct 2026",
    "role": "Head of Logistics",
    "points": [
      "Led and coordinated equipment division members in planning, recording, and providing the physical inventory needed for the program.",
      "Prepared the division budget, managed procurement, and allocated funds for venue and event equipment rentals."
    ]
  }
];
