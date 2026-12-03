export type Role = "candidate" | "recruiter";
export type Job = {
  id: string;
  title: string;
  company: string;
  color: string;
  location: string;
  mode: string;
  type: string;
  salary: string;
  description: string;
  skills: string[];
  phases: string[];
  posted: string;
  status: "open" | "closed";
};
export type Application = {
  id: string;
  jobId: string;
  candidateId: string;
  name: string;
  email: string;
  stage: number;
  state: "active" | "offer" | "rejected" | "withdrawn";
  phases: string[];
  created: string;
  note: string;
  events: { label: string; note: string; date: string }[];
};
export type Interview = {
  id: string;
  applicationId: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  location: string;
  status: "scheduled" | "cancelled";
};
export type Message = {
  id: string;
  applicationId: string;
  author: Role;
  text: string;
  date: string;
};
export type State = {
  version: 1;
  role: Role;
  candidate: {
    name: string;
    email: string;
    headline: string;
    location: string;
    skills: string;
    bio: string;
  };
  recruiter: {
    name: string;
    email: string;
    headline: string;
    location: string;
    skills: string;
    bio: string;
  };
  jobs: Job[];
  applications: Application[];
  interviews: Interview[];
  messages: Message[];
  saved: string[];
  templates: { id: string; name: string; body: string }[];
  notifications: { id: string; text: string; date: string; read: boolean }[];
};
const date = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const phases = ["Applied", "Screening", "Interview", "Final review", "Offer"];
export function seed(): State {
  const jobs: Job[] = [
    {
      id: "job1",
      title: "Product Designer",
      company: "Linear Labs",
      color: "purple",
      location: "New York, NY",
      mode: "Hybrid",
      type: "Full-time",
      salary: "$95,000–$125,000",
      description:
        "Help a thoughtful product team make complex tools feel simple. You will take a feature from discovery through prototypes, collaborate with engineers, and learn from usability testing. We care about clear thinking, accessible interfaces, and the details that make everyday work better.",
      skills: ["Figma", "Design systems", "Prototyping"],
      phases: [...phases],
      posted: date(-4),
      status: "open",
    },
    {
      id: "job2",
      title: "Frontend Developer",
      company: "Northstar",
      color: "blue",
      location: "Austin, TX",
      mode: "Remote",
      type: "Full-time",
      salary: "$100,000–$135,000",
      description:
        "Build accessible web experiences with React and TypeScript. Work closely with design to ship reusable components, connect product interfaces to APIs, and improve performance across devices. You will own features and contribute to a small, supportive engineering team.",
      skills: ["React", "TypeScript", "CSS"],
      phases: [...phases],
      posted: date(-2),
      status: "open",
    },
    {
      id: "job3",
      title: "UX Researcher",
      company: "Bloom Studio",
      color: "orange",
      location: "Boston, MA",
      mode: "Hybrid",
      type: "Full-time",
      salary: "$85,000–$115,000",
      description:
        "Bring user needs into product decisions through interviews, usability studies, and clear research synthesis. Partner with designers and product managers to turn observations into testable changes.",
      skills: ["User research", "Usability testing", "Synthesis"],
      phases: [...phases],
      posted: date(-6),
      status: "open",
    },
    {
      id: "job4",
      title: "UI Engineer",
      company: "Orbit",
      color: "dark",
      location: "Dallas, TX",
      mode: "On-site",
      type: "Full-time",
      salary: "$90,000–$120,000",
      description:
        "Translate interaction designs into resilient, responsive interfaces. Help maintain a component library and make sure the product works well for keyboard and screen-reader users.",
      skills: ["JavaScript", "Accessibility", "HTML / CSS"],
      phases: [...phases],
      posted: date(-1),
      status: "open",
    },
    {
      id: "job5",
      title: "Design Systems Intern",
      company: "Evergreen",
      color: "green",
      location: "Newark, NJ",
      mode: "Remote",
      type: "Internship",
      salary: "$28–$35 / hour",
      description:
        "Learn how a shared design system supports multiple product teams. Document components, build prototypes, and help review visual and interaction consistency.",
      skills: ["Figma", "Components", "Documentation"],
      phases: ["Applied", "Portfolio review", "Interview", "Offer"],
      posted: date(-3),
      status: "open",
    },
    {
      id: "job6",
      title: "Python Web Developer",
      company: "Meridian",
      color: "blue",
      location: "Jersey City, NJ",
      mode: "Hybrid",
      type: "Contract",
      salary: "$45–$65 / hour",
      description:
        "Build internal web tools with Python and a modern browser interface. Improve data validation, connect services, and deliver practical features with clear tests and documentation.",
      skills: ["Python", "REST APIs", "SQL"],
      phases: [...phases],
      posted: date(-5),
      status: "open",
    },
  ];
  const applications: Application[] = [
    ["app1", "job1", 2],
    ["app2", "job2", 1],
    ["app3", "job3", 3],
    ["app4", "job4", 0],
  ].map(([id, jobId, stage], i) => ({
    id: String(id),
    jobId: String(jobId),
    candidateId: "candidate1",
    name: "Ben Carter",
    email: "ben@example.test",
    stage: Number(stage),
    state: "active",
    phases: [...phases],
    created: date(-12 + i * 2),
    note: "I enjoy making complex workflows clear and would love to contribute to your team.",
    events: Array.from({ length: Number(stage) + 1 }, (_, n) => ({
      label: phases[n],
      note:
        n === 0
          ? "Application received. Your timeline will update as the team reviews it."
          : n === Number(stage)
            ? "The hiring team moved your application to this phase."
            : "Review completed.",
      date: date(-12 + i * 2 + n * 2),
    })),
  }));
  applications.push({
    id: "app5",
    jobId: "job1",
    candidateId: "candidate2",
    name: "Maya Patel",
    email: "maya@example.test",
    stage: 1,
    state: "active",
    phases: [...phases],
    created: date(-4),
    note: "Product designer with a focus on enterprise tools.",
    events: [
      { label: "Applied", note: "Application received.", date: date(-4) },
      {
        label: "Screening",
        note: "Portfolio review in progress.",
        date: date(-2),
      },
    ],
  });
  return {
    version: 1,
    role: "candidate",
    candidate: {
      name: "Ben Carter",
      email: "ben@example.test",
      headline: "Product designer · Finding my next chapter",
      location: "Newark, NJ",
      skills: "Figma, Prototyping, User research, React",
      bio: "I enjoy making digital products easier to understand and use.",
    },
    recruiter: {
      name: "Sarah Davis",
      email: "sarah@example.test",
      headline: "Talent partner · Candidate experience first",
      location: "New York, NY",
      skills: "Recruiting, Interview planning, Candidate communication",
      bio: "Building a hiring experience with more clarity and fewer unanswered questions.",
    },
    jobs,
    applications,
    interviews: [
      {
        id: "int1",
        applicationId: "app1",
        title: "Portfolio conversation",
        date: date(2),
        time: "10:30",
        duration: "45",
        location: "Video call · link to be shared",
        status: "scheduled",
      },
      {
        id: "int2",
        applicationId: "app3",
        title: "Meet the product team",
        date: date(5),
        time: "14:00",
        duration: "60",
        location: "Video call · link to be shared",
        status: "scheduled",
      },
    ],
    messages: [
      {
        id: "msg1",
        applicationId: "app1",
        author: "recruiter",
        text: "Hi Ben! We enjoyed reviewing your portfolio. We would love to hear more about your process during our upcoming conversation.",
        date: date(-1) + "T10:30:00",
      },
      {
        id: "msg2",
        applicationId: "app1",
        author: "candidate",
        text: "Thank you, Sarah. I’m looking forward to it. I’ll prepare two projects to walk through.",
        date: date(-1) + "T11:15:00",
      },
      {
        id: "msg3",
        applicationId: "app3",
        author: "recruiter",
        text: "Your research exercise is with the team for final review. We’ll share the next update here.",
        date: date() + "T09:00:00",
      },
    ],
    saved: ["job5"],
    templates: [
      {
        id: "tpl1",
        name: "Interview invitation",
        body: "Thank you for sharing your experience with us. We would like to invite you to the next interview phase. Please check your interview calendar for the proposed time.",
      },
      {
        id: "tpl2",
        name: "Review update",
        body: "Your application is still under review. Thank you for your patience. We will post the next update on your application timeline.",
      },
    ],
    notifications: [
      {
        id: "n1",
        text: "Your Linear Labs application moved to Interview.",
        date: date(-1),
        read: false,
      },
      {
        id: "n2",
        text: "Your Bloom Studio conversation is on the calendar.",
        date: date(-2),
        read: false,
      },
    ],
  };
}
export function advanceApplication(
  app: Application,
  note: string,
  at: string,
): Application {
  if (app.state !== "active" || app.stage >= app.phases.length - 1)
    throw new Error("This application cannot move forward.");
  const stage = app.stage + 1;
  return {
    ...app,
    stage,
    state: stage === app.phases.length - 1 ? "offer" : "active",
    events: [
      ...app.events,
      {
        label: app.phases[stage],
        note: note.trim() || "The hiring team updated this phase.",
        date: at,
      },
    ],
  };
}
export function validPhases(phases: string[]) {
  return (
    phases.length >= 2 &&
    phases.length <= 8 &&
    phases.every((p) => p.trim().length > 0 && p.length <= 40) &&
    new Set(phases.map((p) => p.trim().toLowerCase())).size === phases.length
  );
}
export function phaseSummary(applications: Application[]) {
  const phases = [
    ...new Set(applications.flatMap((application) => application.phases)),
  ];
  return phases.map((label) => ({
    label,
    count: applications.filter(
      (application) =>
        (application.state === "active" || application.state === "offer") &&
        application.phases[application.stage] === label,
    ).length,
  }));
}

export function canApply(state: State, jobId: string) {
  return (
    state.jobs.some((j) => j.id === jobId && j.status === "open") &&
    !state.applications.some(
      (a) => a.jobId === jobId && a.candidateId === "candidate1",
    )
  );
}
export function interviewClashes(
  events: Interview[],
  date: string,
  time: string,
  duration: string,
  ignoreId = "",
) {
  const start = Date.parse(date + "T" + time);
  return events.some(
    (e) =>
      e.id !== ignoreId &&
      e.status === "scheduled" &&
      start < Date.parse(e.date + "T" + e.time) + Number(e.duration) * 60000 &&
      start + Number(duration) * 60000 > Date.parse(e.date + "T" + e.time),
  );
}
