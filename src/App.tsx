import {
  useState,
  type Dispatch,
  type SetStateAction,
  type FormEvent,
} from "react";
import {
  Icon,
  Modal,
  Button,
  Badge,
  Empty,
  Heading,
  Stat,
  Field,
  SearchBox,
  Avatar,
  Toast,
  Calendar,
  Pagination,
  useRoute,
  useStore,
  uid,
  day,
  formatDate,
  go,
  formValues,
  csv,
  downloadBlob,
  exportJson,
} from "./ui";
import {
  seed,
  advanceApplication,
  validPhases,
  canApply,
  interviewClashes,
  phaseSummary,
  type State,
  type Job,
  type Application,
  type Interview,
} from "./domain";

type Props = {
  state: State;
  update: Dispatch<SetStateAction<State>>;
  notify: (message: string) => void;
};
const tone = (app: Application) =>
  app.state === "rejected" || app.state === "withdrawn"
    ? "red"
    : app.state === "offer"
      ? "green"
      : app.stage === 2
        ? "purple"
        : app.stage === 0
          ? "blue"
          : "orange";
const appLabel = (app: Application) =>
  app.state === "active"
    ? app.phases[app.stage]
    : app.state[0].toUpperCase() + app.state.slice(1);
const getJob = (state: State, id: string) =>
  state.jobs.find((j) => j.id === id)!;

function Company({ job }: { job: Job }) {
  return <span className={"company-icon " + job.color}>{job.company[0]}</span>;
}
function ApplicationRows({
  apps,
  state,
}: {
  apps: Application[];
  state: State;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{state.role === "candidate" ? "Opportunity" : "Candidate"}</th>
            <th>Status</th>
            <th>Applied</th>
            <th>Progress</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {apps.map((app) => {
            const job = getJob(state, app.jobId);
            return (
              <tr key={app.id}>
                <td>
                  <div className="table-title">
                    {state.role === "candidate" ? (
                      <Company job={job} />
                    ) : (
                      <Avatar name={app.name} />
                    )}
                    <div>
                      <span className="table-name">
                        {state.role === "candidate" ? job.title : app.name}
                      </span>
                      <span className="table-sub">
                        {state.role === "candidate" ? job.company : job.title}
                      </span>
                    </div>
                  </div>
                </td>
                <td>
                  <Badge tone={tone(app)}>{appLabel(app)}</Badge>
                </td>
                <td className="muted">{formatDate(app.created)}</td>
                <td>
                  <span className="small muted">
                    {app.stage + 1} of {app.phases.length} phases
                  </span>
                  <div className="mini-progress">
                    {app.phases.map((p, i) => (
                      <span key={p} className={i <= app.stage ? "done" : ""} />
                    ))}
                  </div>
                </td>
                <td>
                  <button
                    className="text-link"
                    onClick={() => go("/applications/" + app.id)}
                  >
                    View details
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Overview(props: Props) {
  const { state } = props;
  const apps = state.applications.filter(
    (a) => state.role === "recruiter" || a.candidateId === "candidate1",
  );
  const interviews = state.interviews
    .filter(
      (i) =>
        i.status === "scheduled" &&
        i.date >= day() &&
        apps.some((a) => a.id === i.applicationId),
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const first = state[state.role].name.split(" ")[0];
  return (
    <>
      <Heading
        eyebrow="YOUR NEXT CHAPTER"
        title={`Good morning, ${first}`}
        description={
          state.role === "candidate"
            ? "A little clarity for every step of your job search."
            : "Keep your hiring moving, and your candidates in the loop."
        }
        actions={
          <Button
            icon="plus"
            onClick={() =>
              go(state.role === "candidate" ? "/jobs" : "/jobs?new=1")
            }
          >
            {state.role === "candidate"
              ? "Explore opportunities"
              : "Post a new job"}
          </Button>
        }
      />
      <div className="stats">
        <Stat
          label={
            state.role === "candidate"
              ? "Total applications"
              : "Candidates in pipeline"
          }
          value={apps.length}
          detail="Every application, in one place"
          icon="applications"
        />
        <Stat
          label="In progress"
          value={apps.filter((a) => a.state === "active").length}
          detail="Moving through the hiring process"
          icon="clock"
          tone="blue"
        />
        <Stat
          label="Interviews ahead"
          value={interviews.length}
          detail="Your next conversations"
          icon="calendar"
          tone="purple"
        />
        <Stat
          label="Offers received"
          value={apps.filter((a) => a.state === "offer").length}
          detail="The start of something good"
          icon="success"
          tone="orange"
        />
      </div>
      <div className="grid-main">
        <div className="stack">
          <section className="panel">
            <div className="section-head">
              <div>
                <h2>
                  {state.role === "candidate"
                    ? "Your application journey"
                    : "Hiring at a glance"}
                </h2>
                <p className="small muted" style={{ margin: "7px 0 0" }}>
                  Every phase brings you one step closer.
                </p>
              </div>
              <Badge>All applications</Badge>
            </div>
            <div className="pipeline-chart">
              {phaseSummary(apps).map(({ label: p, count }, i) => {
                return (
                  <div className="pipeline-column" key={p}>
                    <div className="pipeline-value">{count}</div>
                    <div
                      className={"pipeline-bar stage-" + (i % 5)}
                      style={{
                        height:
                          Math.max(
                            8,
                            (count /
                              Math.max(
                                1,
                                ...phaseSummary(apps).map((item) => item.count),
                              )) *
                              80,
                          ) + "px",
                      }}
                    />
                    <span>{p}</span>
                  </div>
                );
              })}
            </div>
            <div className="chart-foot">
              <span>
                <i />
                Current application phases
              </span>
              <span>
                {apps.filter((a) => a.state === "active").length} active
                applications
              </span>
            </div>
          </section>
          <section className="panel">
            <div className="section-head">
              <h2>
                {state.role === "candidate"
                  ? "Recent applications"
                  : "Recent candidates"}
              </h2>
              <button className="text-link" onClick={() => go("/applications")}>
                View all
              </button>
            </div>
            <ApplicationRows
              apps={apps.slice().reverse().slice(0, 4)}
              state={state}
            />
          </section>
          <section className="panel">
            <div className="section-head">
              <h2>A little more visibility</h2>
              <Badge tone="green">Your timeline stays current</Badge>
            </div>
            <div className="check-list">
              <div className="check-row">
                <Icon name="check" />
                Application phases, updates, and messages live together, so the
                next step is easy to find.
              </div>
              <div className="check-row">
                <Icon name="check" />
                Switch to the recruiter view to post a role, update a phase, and
                see the candidate timeline change.
              </div>
            </div>
          </section>
        </div>
        <div className="stack sidebar-widgets">
          <section className="hero-banner">
            <div className="eyebrow" style={{ color: "#b2cfb6" }}>
              A CLEARER WAY FORWARD
            </div>
            <h2>
              No more guessing.
              <br />
              Just your next step.
            </h2>
            <p>Good opportunities start with a little more transparency.</p>
            <Button onClick={() => go("/applications")}>
              View your journey
            </Button>
            <div className="hero-art">
              <Icon name="applications" size={140} />
            </div>
          </section>
          <section className="panel">
            <div className="section-head">
              <h2>Coming up next</h2>
              <Icon name="calendar" size={17} />
            </div>
            {interviews.slice(0, 3).map((event) => {
              const app = state.applications.find(
                (a) => a.id === event.applicationId,
              )!;
              const job = getJob(state, app.jobId);
              return (
                <div className="event-row" key={event.id}>
                  <div className="date-tag">
                    <small>{formatDate(event.date, { month: "short" })}</small>
                    <strong>
                      {formatDate(event.date, { day: "numeric" })}
                    </strong>
                  </div>
                  <div>
                    <h3>{event.title}</h3>
                    <p>
                      {job.company} · {event.time}
                    </p>
                    <Badge tone="purple">{event.duration} min</Badge>
                  </div>
                </div>
              );
            })}
            {!interviews.length && (
              <p className="small muted">
                Nothing scheduled. Your next conversation will appear here.
              </p>
            )}
            <button
              className="text-link"
              style={{ marginTop: 17 }}
              onClick={() => go("/interviews")}
            >
              Open your calendar
            </button>
          </section>
          <section className="panel">
            <div className="section-head">
              <h2>Latest updates</h2>
              <Badge>{state.notifications.length}</Badge>
            </div>
            {state.notifications
              .slice(-3)
              .reverse()
              .map((n) => (
                <div className="update-item" key={n.id}>
                  <span className="update-icon">
                    <Icon name="bell" size={14} />
                  </span>
                  <div>
                    <p>{n.text}</p>
                    <small>{formatDate(n.date)}</small>
                  </div>
                </div>
              ))}
          </section>
        </div>
      </div>
    </>
  );
}

function JobEditor({
  job,
  onClose,
  save,
}: {
  job?: Job;
  onClose: () => void;
  save: (job: Job) => void;
}) {
  const [phases, setPhases] = useState(
    job?.phases || ["Applied", "Screening", "Interview", "Offer"],
  );
  const [error, setError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    const f = formValues(event);
    if (!validPhases(phases)) {
      setError("Add 2–8 unique hiring phases, with a name for each.");
      return;
    }
    save({
      id: job?.id || uid(),
      title: String(f.get("title")).trim(),
      company: String(f.get("company")).trim(),
      location: String(f.get("location")).trim(),
      mode: String(f.get("mode")),
      type: String(f.get("type")),
      salary: String(f.get("salary")).trim(),
      description: String(f.get("description")).trim(),
      skills: String(f.get("skills"))
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      phases: phases.map((p) => p.trim()),
      color: job?.color || "green",
      status: job?.status || "open",
      posted: job?.posted || day(),
    });
  };
  return (
    <Modal
      title={job ? "Edit opportunity" : "Post a new opportunity"}
      onClose={onClose}
      wide
    >
      <form onSubmit={submit}>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <div className="form-row">
          <Field label="Job title">
            <input
              name="title"
              defaultValue={job?.title}
              required
              maxLength={100}
            />
          </Field>
          <Field label="Company">
            <input
              name="company"
              defaultValue={job?.company}
              required
              maxLength={60}
            />
          </Field>
        </div>
        <div className="form-row">
          <Field label="Location">
            <input
              name="location"
              defaultValue={job?.location}
              required
              maxLength={100}
            />
          </Field>
          <Field label="Salary or range">
            <input
              name="salary"
              defaultValue={job?.salary}
              required
              maxLength={80}
            />
          </Field>
        </div>
        <div className="form-row">
          <Field label="Work arrangement">
            <select name="mode" defaultValue={job?.mode}>
              {["Remote", "Hybrid", "On-site"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Employment type">
            <select name="type" defaultValue={job?.type}>
              {["Full-time", "Part-time", "Contract", "Internship"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="About the opportunity">
          <textarea
            name="description"
            defaultValue={job?.description}
            required
            minLength={30}
            maxLength={4000}
          />
        </Field>
        <Field label="Skills, separated by commas">
          <input
            name="skills"
            defaultValue={job?.skills.join(", ")}
            maxLength={300}
          />
        </Field>
        <h3>Hiring phases</h3>
        <p className="small muted">
          Existing applications keep the phase sequence they started with.
        </p>
        <div className="step-list">
          {phases.map((phase, i) => (
            <div className="step-edit" key={i}>
              <span className="small muted">{i + 1}.</span>
              <input
                aria-label={"Phase " + (i + 1)}
                value={phase}
                maxLength={40}
                onChange={(e) =>
                  setPhases((p) =>
                    p.map((v, n) => (n === i ? e.target.value : v)),
                  )
                }
              />
              <button
                type="button"
                className="icon-button"
                aria-label={"Remove phase " + (i + 1)}
                disabled={phases.length <= 2}
                onClick={() => setPhases((p) => p.filter((_, n) => n !== i))}
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          ))}
        </div>
        <button
          className="text-link"
          type="button"
          disabled={phases.length >= 8}
          onClick={() => setPhases((p) => [...p, ""])}
        >
          Add another phase
        </button>
        <div className="form-actions">
          <Button secondary onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {job ? "Save opportunity" : "Publish opportunity"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function Jobs({ state, update, notify }: Props) {
  const route = useRoute();
  const params = new URLSearchParams(route.split("?")[1]);
  const [query, setQuery] = useState(params.get("q") || "");
  const [mode, setMode] = useState("All arrangements");
  const [type, setType] = useState("All types");
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState<Job | null>(null);
  const [editing, setEditing] = useState<Job | false | null>(
    params.has("new") ? false : null,
  );
  const [applying, setApplying] = useState(false);
  const [page, setPage] = useState(1);
  const filtered = state.jobs.filter(
    (j) =>
      (state.role === "recruiter" || j.status === "open") &&
      (!savedOnly || state.saved.includes(j.id)) &&
      (mode === "All arrangements" || j.mode === mode) &&
      (type === "All types" || j.type === type) &&
      (j.title + " " + j.company + " " + j.skills.join(" "))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const save = (job: Job) => {
    update((s) => ({
      ...s,
      jobs: s.jobs.some((j) => j.id === job.id)
        ? s.jobs.map((j) => (j.id === job.id ? job : j))
        : [job, ...s.jobs],
    }));
    setEditing(null);
    if (params.has("new")) go("/jobs");
    notify("Opportunity saved.");
  };
  const closeEditor = () => {
    setEditing(null);
    if (params.has("new")) go("/jobs");
  };
  const toggleSave = (id: string) =>
    update((s) => ({
      ...s,
      saved: s.saved.includes(id)
        ? s.saved.filter((x) => x !== id)
        : [...s.saved, id],
    }));
  const apply = (event: FormEvent<HTMLFormElement>) => {
    const f = formValues(event);
    if (!selected || !canApply(state, selected.id)) return;
    const app: Application = {
      id: uid(),
      jobId: selected.id,
      candidateId: "candidate1",
      name: state.candidate.name,
      email: state.candidate.email,
      stage: 0,
      state: "active",
      phases: [...selected.phases],
      created: day(),
      note: String(f.get("note")).trim(),
      events: [
        {
          label: selected.phases[0],
          note: "Your application was submitted. You can follow every update here.",
          date: day(),
        },
      ],
    };
    update((s) => ({
      ...s,
      applications: [app, ...s.applications],
      notifications: [
        ...s.notifications,
        {
          id: uid(),
          text: `Application submitted to ${selected.company}.`,
          date: day(),
          read: false,
        },
      ],
    }));
    setApplying(false);
    setSelected(null);
    go("/applications/" + app.id);
    notify("Application submitted. Your timeline is ready.");
  };
  return (
    <>
      <Heading
        eyebrow="FIND YOUR NEXT CHAPTER"
        title={
          state.role === "candidate"
            ? "Opportunities worth exploring"
            : "Your open opportunities"
        }
        description="A good fit starts with a clear picture of the role and what comes next."
        actions={
          state.role === "recruiter" ? (
            <Button icon="plus" onClick={() => setEditing(false)}>
              Post a new job
            </Button>
          ) : (
            <Button
              secondary
              icon="save"
              onClick={() => {
                setSavedOnly((v) => !v);
                setPage(1);
              }}
            >
              {savedOnly
                ? "Show all opportunities"
                : `Saved jobs (${state.saved.length})`}
            </Button>
          )
        }
      />
      <div className="toolbar">
        <div className="toolbar-left">
          <SearchBox
            value={query}
            onChange={(s) => {
              setQuery(s);
              setPage(1);
            }}
            placeholder="Search roles, companies, or skills"
          />
          <select
            aria-label="Work arrangement filter"
            className="compact-select"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setPage(1);
            }}
          >
            {["All arrangements", "Remote", "Hybrid", "On-site"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select
            aria-label="Employment type filter"
            className="compact-select"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            {[
              "All types",
              "Full-time",
              "Part-time",
              "Contract",
              "Internship",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        <span className="small muted">{filtered.length} opportunities</span>
      </div>
      <div className="cards">
        {filtered.slice((page - 1) * 6, page * 6).map((job) => (
          <article className="list-card job-card" key={job.id}>
            <div className="flex between">
              <Company job={job} />
              <button
                className="icon-button"
                aria-label={
                  (state.saved.includes(job.id) ? "Unsave " : "Save ") +
                  job.title
                }
                onClick={() => toggleSave(job.id)}
              >
                <Icon
                  name={state.saved.includes(job.id) ? "check" : "save"}
                  size={18}
                />
              </button>
            </div>
            <span className="job-company">{job.company}</span>
            <h2>{job.title}</h2>
            <p className="flex" style={{ gap: 5 }}>
              <Icon name="pin" size={13} />
              {job.location}
            </p>
            <div className="chips">
              <Badge>{job.mode}</Badge>
              <Badge>{job.type}</Badge>
              {job.status === "closed" && <Badge tone="red">Closed</Badge>}
            </div>
            <p className="job-description">{job.description}</p>
            <div className="chips">
              {job.skills.slice(0, 3).map((skill) => (
                <span className="skill" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
            <div className="action-row">
              <strong className="small">{job.salary}</strong>
              <Button
                secondary
                onClick={() => {
                  setSelected(job);
                  setApplying(false);
                }}
              >
                View role
              </Button>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <Empty
          title="No opportunities in this view"
          detail="Try a different search or clear your filters."
        />
      )}
      <Pagination
        page={page}
        total={filtered.length}
        pageSize={6}
        onChange={setPage}
      />
      {selected && (
        <Modal
          title={applying ? "Make your introduction" : selected.title}
          onClose={() => setSelected(null)}
          wide
        >
          {applying ? (
            <form onSubmit={apply}>
              <p className="small muted">
                {selected.company} · {selected.location}
              </p>
              <Field
                label="A short introduction"
                hint="Tell the team why this opportunity interests you."
              >
                <textarea
                  name="note"
                  required
                  minLength={15}
                  maxLength={2000}
                />
              </Field>
              <div className="notice">
                Your profile name, email, and introduction will be visible in
                the recruiter view of this local demo.
              </div>
              <div className="form-actions">
                <Button secondary onClick={() => setApplying(false)}>
                  Back to role
                </Button>
                <Button type="submit">Submit application</Button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex" style={{ marginBottom: 22 }}>
                <Company job={selected} />
                <div>
                  <strong>{selected.company}</strong>
                  <p className="small muted" style={{ margin: 0 }}>
                    {selected.location} · {selected.mode}
                  </p>
                </div>
              </div>
              <div className="chips" style={{ marginBottom: 24 }}>
                <Badge tone="green">{selected.salary}</Badge>
                <Badge>{selected.type}</Badge>
              </div>
              <h3>About the role</h3>
              <p className="detail-copy">{selected.description}</p>
              <h3>What you’ll bring</h3>
              <div className="chips">
                {selected.skills.map((s) => (
                  <span className="skill" key={s}>
                    {s}
                  </span>
                ))}
              </div>
              <h3 style={{ marginTop: 26 }}>A transparent hiring journey</h3>
              <ol className="phase-strip">
                {selected.phases.map((p, i) => (
                  <li key={p}>
                    <span>{i + 1}</span>
                    {p}
                  </li>
                ))}
              </ol>
              <div className="form-actions">
                {state.role === "candidate" ? (
                  <Button
                    disabled={!canApply(state, selected.id)}
                    onClick={() => setApplying(true)}
                  >
                    {canApply(state, selected.id)
                      ? "Apply for this role"
                      : "Already applied"}
                  </Button>
                ) : (
                  <>
                    <Button
                      secondary
                      onClick={() => {
                        setEditing(selected);
                        setSelected(null);
                      }}
                    >
                      Edit opportunity
                    </Button>
                    <Button
                      onClick={() => {
                        update((s) => ({
                          ...s,
                          jobs: s.jobs.map((j) =>
                            j.id === selected.id
                              ? {
                                  ...j,
                                  status:
                                    j.status === "open" ? "closed" : "open",
                                }
                              : j,
                          ),
                        }));
                        setSelected(null);
                        notify("Opportunity status updated.");
                      }}
                    >
                      {selected.status === "open"
                        ? "Close applications"
                        : "Reopen applications"}
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </Modal>
      )}
      {editing !== null && (
        <JobEditor
          job={editing || undefined}
          onClose={closeEditor}
          save={save}
        />
      )}
    </>
  );
}

function Applications(props: Props) {
  const { state, notify } = props;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All applications");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const apps = state.applications
    .filter(
      (a) =>
        (state.role === "recruiter" || a.candidateId === "candidate1") &&
        (status === "All applications" ||
          (status === "Active"
            ? a.state === "active"
            : a.state === status.toLowerCase())) &&
        (
          a.name +
          " " +
          getJob(state, a.jobId).title +
          " " +
          getJob(state, a.jobId).company
        )
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "newest"
        ? b.created.localeCompare(a.created)
        : a.created.localeCompare(b.created),
    );
  return (
    <>
      <Heading
        eyebrow="EVERY STEP, IN VIEW"
        title={
          state.role === "candidate"
            ? "Your applications"
            : "Candidate pipeline"
        }
        description="Know where things stand, and what comes next."
        actions={
          <Button
            secondary
            icon="download"
            onClick={() => {
              downloadBlob(
                "eztrack-applications.csv",
                csv([
                  ["Candidate", "Role", "Company", "Status", "Applied"],
                  ...apps.map((a) => [
                    a.name,
                    getJob(state, a.jobId).title,
                    getJob(state, a.jobId).company,
                    appLabel(a),
                    a.created,
                  ]),
                ]),
              );
              notify("Application list exported.");
            }}
          >
            Export list
          </Button>
        }
      />
      <section className="panel">
        <div className="toolbar">
          <div className="toolbar-left">
            <SearchBox
              value={query}
              onChange={(s) => {
                setQuery(s);
                setPage(1);
              }}
              placeholder="Search applications"
            />
            <select
              className="compact-select"
              aria-label="Application status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              {[
                "All applications",
                "Active",
                "Offer",
                "Rejected",
                "Withdrawn",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <select
            aria-label="Sort applications"
            className="compact-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        {apps.length ? (
          <ApplicationRows
            apps={apps.slice((page - 1) * 8, page * 8)}
            state={state}
          />
        ) : (
          <Empty
            title="No matching applications"
            detail="Try another filter, or explore opportunities to start a new application."
          />
        )}
        <Pagination page={page} total={apps.length} onChange={setPage} />
      </section>
    </>
  );
}

function ApplicationDetail({
  id,
  state,
  update,
  notify,
}: Props & { id: string }) {
  const app = state.applications.find((a) => a.id === id);
  const [note, setNote] = useState("");
  const [confirm, setConfirm] = useState<"rejected" | "withdrawn" | null>(null);
  if (!app)
    return (
      <Empty
        title="Application not found"
        detail="Return to the application list and select an existing entry."
        action={
          <Button onClick={() => go("/applications")}>View applications</Button>
        }
      />
    );
  const job = getJob(state, app.jobId);
  const advance = () => {
    try {
      const changed = advanceApplication(app, note, day());
      update((s) => ({
        ...s,
        applications: s.applications.map((a) => (a.id === id ? changed : a)),
        notifications: [
          ...s.notifications,
          {
            id: uid(),
            text: `${job.company}: your application is now at ${changed.phases[changed.stage]}.`,
            date: day(),
            read: false,
          },
        ],
      }));
      setNote("");
      notify("Phase updated. The candidate timeline is current.");
    } catch (error) {
      notify((error as Error).message);
    }
  };
  const finish = () => {
    if (!confirm) return;
    update((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.id === id
          ? {
              ...a,
              state: confirm,
              events: [
                ...a.events,
                {
                  label:
                    confirm === "rejected"
                      ? "Application closed"
                      : "Application withdrawn",
                  note: note || "This application is no longer active.",
                  date: day(),
                },
              ],
            }
          : a,
      ),
      interviews: s.interviews.map((i) =>
        i.applicationId === id ? { ...i, status: "cancelled" } : i,
      ),
    }));
    setConfirm(null);
    notify("Application updated. Associated interviews have been cancelled.");
  };
  return (
    <>
      <button
        className="text-link"
        style={{ marginBottom: 18 }}
        onClick={() => go("/applications")}
      >
        Back to applications
      </button>
      <Heading
        eyebrow="YOUR APPLICATION TIMELINE"
        title={job.title}
        description={`${job.company} · ${job.location}`}
        actions={<Badge tone={tone(app)}>{appLabel(app)}</Badge>}
      />
      <div className="grid-main">
        <section className="panel">
          <div className="section-head">
            <h2>A clearer path forward</h2>
            <span className="small muted">
              Applied {formatDate(app.created)}
            </span>
          </div>
          <div className="timeline">
            {app.phases.map((phase, i) => {
              const event = app.events.find((e) => e.label === phase);
              return (
                <div className="timeline-item" key={phase}>
                  <div
                    className={
                      "timeline-dot " +
                      (i < app.stage
                        ? "done"
                        : i === app.stage
                          ? "current"
                          : "")
                    }
                  >
                    {i < app.stage ? <Icon name="check" size={15} /> : i + 1}
                  </div>
                  <div>
                    <h3>
                      {phase}{" "}
                      {i === app.stage && app.state === "active" && (
                        <Badge tone="green">Current phase</Badge>
                      )}
                    </h3>
                    <p>
                      {event?.note ||
                        (i > app.stage
                          ? "We’ll share an update when your application reaches this phase."
                          : "Phase completed.")}
                    </p>
                    {event && <small>{formatDate(event.date)}</small>}
                  </div>
                </div>
              );
            })}
          </div>
          {(app.state === "rejected" || app.state === "withdrawn") && (
            <div className="notice warning">
              This application is {app.state}. The timeline is preserved for
              your records.
            </div>
          )}
        </section>
        <div className="stack">
          <section className="panel">
            <div className="flex" style={{ marginBottom: 18 }}>
              <Avatar name={app.name} />
              <div>
                <h3>{app.name}</h3>
                <span className="small muted">{app.email}</span>
              </div>
            </div>
            <h3>Introduction</h3>
            <p className="small muted">{app.note}</p>
            <Button
              secondary
              icon="messages"
              onClick={() => go("/messages?thread=" + id)}
            >
              Open conversation
            </Button>
          </section>
          {state.role === "recruiter" && app.state === "active" && (
            <section className="panel">
              <h2>Manage this phase</h2>
              <Field label="Update for the candidate">
                <textarea
                  value={note}
                  maxLength={1000}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share a useful update about the next step."
                />
              </Field>
              <div className="stack" style={{ gap: 10 }}>
                <Button
                  onClick={advance}
                  disabled={app.stage >= app.phases.length - 1}
                >
                  Move to {app.phases[app.stage + 1] || "next phase"}
                </Button>
                <Button secondary onClick={() => go("/interviews?new=" + id)}>
                  Schedule interview
                </Button>
                <Button danger onClick={() => setConfirm("rejected")}>
                  Close application
                </Button>
              </div>
            </section>
          )}
          {state.role === "candidate" && app.state === "active" && (
            <section className="panel">
              <h2>A change of plans?</h2>
              <p className="small muted">
                You can withdraw this application. Its history will stay
                available.
              </p>
              <Button secondary onClick={() => setConfirm("withdrawn")}>
                Withdraw application
              </Button>
            </section>
          )}
        </div>
      </div>
      {confirm && (
        <Modal
          title={
            confirm === "rejected"
              ? "Close this application?"
              : "Withdraw this application?"
          }
          onClose={() => setConfirm(null)}
        >
          <p className="small muted">
            This ends the active application and cancels associated interviews.
            Its timeline will remain available.
          </p>
          <div className="form-actions">
            <Button secondary onClick={() => setConfirm(null)}>
              Keep application
            </Button>
            <Button danger onClick={finish}>
              Confirm {confirm === "rejected" ? "closure" : "withdrawal"}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Interviews({ state, update, notify }: Props) {
  const route = useRoute();
  const suggested = new URLSearchParams(route.split("?")[1]).get("new");
  const [show, setShow] = useState(Boolean(suggested));
  const [selected, setSelected] = useState(day());
  const [error, setError] = useState("");
  const closeScheduler = () => {
    setShow(false);
    if (suggested) go("/interviews");
  };
  const apps = state.applications.filter(
    (a) =>
      (state.role === "recruiter" || a.candidateId === "candidate1") &&
      (a.state === "active" || a.state === "offer"),
  );
  const events = state.interviews
    .filter(
      (i) =>
        apps.some((a) => a.id === i.applicationId) && i.status === "scheduled",
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const submit = (event: FormEvent<HTMLFormElement>) => {
    const f = formValues(event);
    const date = String(f.get("date")),
      time = String(f.get("time")),
      duration = String(f.get("duration"));
    if (new Date(date + "T" + time) <= new Date()) {
      setError("Choose a future interview time.");
      return;
    }
    if (interviewClashes(state.interviews, date, time, duration)) {
      setError(
        "Another interview overlaps this time. Please choose a different slot.",
      );
      return;
    }
    const interview: Interview = {
      id: uid(),
      applicationId: String(f.get("applicationId")),
      title: String(f.get("title")).trim(),
      date,
      time,
      duration,
      location: String(f.get("location")).trim(),
      status: "scheduled",
    };
    update((s) => ({
      ...s,
      interviews: [...s.interviews, interview],
      notifications: [
        ...s.notifications,
        {
          id: uid(),
          text: `Interview scheduled: ${interview.title}.`,
          date: day(),
          read: false,
        },
      ],
    }));
    setSelected(date);
    setError("");
    closeScheduler();
    notify("Interview added to the calendar.");
  };
  return (
    <>
      <Heading
        eyebrow="MAKE SPACE FOR THE CONVERSATION"
        title="Your interview calendar"
        description="A clear view of the conversations ahead. Times use your device’s local timezone."
        actions={
          state.role === "recruiter" && (
            <Button
              icon="plus"
              disabled={!apps.length}
              onClick={() => setShow(true)}
            >
              Schedule an interview
            </Button>
          )
        }
      />
      <div className="grid-main">
        <Calendar
          events={events.map((e) => ({ date: e.date, title: e.title }))}
          selected={selected}
          onSelect={setSelected}
        />
        <section className="panel">
          <div className="section-head">
            <h2>{formatDate(selected, { month: "long", day: "numeric" })}</h2>
            <Badge>
              {events.filter((e) => e.date === selected).length} events
            </Badge>
          </div>
          {events
            .filter((e) => e.date === selected)
            .map((e) => (
              <div className="interview-card" key={e.id}>
                <Badge tone="purple">
                  {e.time} · {e.duration} min
                </Badge>
                <h3>{e.title}</h3>
                <p>
                  {
                    getJob(
                      state,
                      state.applications.find((a) => a.id === e.applicationId)!
                        .jobId,
                    ).company
                  }
                </p>
                <p className="small muted">{e.location}</p>
                {state.role === "recruiter" && (
                  <button
                    className="text-link"
                    onClick={() => {
                      update((s) => ({
                        ...s,
                        interviews: s.interviews.map((i) =>
                          i.id === e.id ? { ...i, status: "cancelled" } : i,
                        ),
                      }));
                      notify("Interview cancelled.");
                    }}
                  >
                    Cancel interview
                  </button>
                )}
              </div>
            ))}
          {!events.some((e) => e.date === selected) && (
            <p className="small muted">
              A little breathing room. No interviews on this date.
            </p>
          )}
          <h3 style={{ marginTop: 28 }}>Upcoming conversations</h3>
          {events
            .filter((e) => e.date >= day())
            .slice(0, 4)
            .map((e) => (
              <button
                key={e.id}
                className="event-row calendar-event-link"
                onClick={() => setSelected(e.date)}
              >
                <div className="date-tag">
                  <small>{formatDate(e.date, { month: "short" })}</small>
                  <strong>{formatDate(e.date, { day: "numeric" })}</strong>
                </div>
                <div>
                  <h3>{e.title}</h3>
                  <p>
                    {e.time} · {e.duration} minutes
                  </p>
                </div>
              </button>
            ))}
        </section>
      </div>
      {show && (
        <Modal title="Schedule a conversation" onClose={closeScheduler}>
          <form onSubmit={submit}>
            {error && (
              <div role="alert" className="form-error">
                {error}
              </div>
            )}
            <Field label="Application">
              <select
                name="applicationId"
                defaultValue={suggested || apps[0]?.id}
                required
              >
                {apps.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} · {getJob(state, a.jobId).title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Interview title">
              <input
                name="title"
                defaultValue="Meet the team"
                required
                maxLength={80}
              />
            </Field>
            <div className="form-row">
              <Field label="Date">
                <input
                  name="date"
                  type="date"
                  min={day()}
                  defaultValue={selected}
                  required
                />
              </Field>
              <Field label="Local time">
                <input name="time" type="time" defaultValue="10:00" required />
              </Field>
            </div>
            <div className="form-row">
              <Field label="Duration">
                <select name="duration">
                  {["15", "30", "45", "60", "90"].map((n) => (
                    <option key={n} value={n}>
                      {n} minutes
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Location or meeting link">
                <input
                  name="location"
                  required
                  maxLength={200}
                  placeholder="Office address or video link"
                />
              </Field>
            </div>
            <div className="form-actions">
              <Button secondary onClick={closeScheduler}>
                Cancel
              </Button>
              <Button type="submit">Save interview</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Messages({ state, update, notify }: Props) {
  const route = useRoute();
  const target = new URLSearchParams(route.split("?")[1]).get("thread");
  const apps = state.applications.filter(
    (a) => state.role === "recruiter" || a.candidateId === "candidate1",
  );
  const [thread, setThread] = useState(target || apps[0]?.id || "");
  const [text, setText] = useState("");
  const active = apps.find((a) => a.id === thread) || apps[0];
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text.trim() || !active) return;
    update((s) => ({
      ...s,
      messages: [
        ...s.messages,
        {
          id: uid(),
          applicationId: active.id,
          author: state.role,
          text: text.trim(),
          date: new Date().toISOString(),
        },
      ],
    }));
    setText("");
    notify("Message added to this conversation.");
  };
  return (
    <>
      <Heading
        eyebrow="GOOD COMMUNICATION, LESS GUESSING"
        title="Your conversations"
        description="Keep questions, feedback, and next steps close to the application."
      />
      <section className="panel message-layout">
        <aside className="thread-list">
          <h2>All conversations</h2>
          {apps.map((a) => {
            const job = getJob(state, a.jobId);
            return (
              <button
                key={a.id}
                className={
                  "thread-button " + (active?.id === a.id ? "active" : "")
                }
                onClick={() => {
                  setThread(a.id);
                  setText("");
                }}
              >
                <Company job={job} />
                <span>
                  <strong>
                    {state.role === "candidate" ? job.company : a.name}
                  </strong>
                  <small>{job.title}</small>
                </span>
              </button>
            );
          })}
        </aside>
        {active ? (
          <div className="chat">
            <div className="chat-head">
              <strong>
                {state.role === "candidate"
                  ? getJob(state, active.jobId).company
                  : active.name}
              </strong>
              <p>
                {getJob(state, active.jobId).title} ·{" "}
                <button
                  className="text-link"
                  onClick={() => go("/applications/" + active.id)}
                >
                  View application
                </button>
              </p>
            </div>
            <div className="chat-log">
              {state.messages
                .filter((m) => m.applicationId === active.id)
                .map((m) => (
                  <div
                    key={m.id}
                    className={
                      "bubble " + (m.author === state.role ? "mine" : "")
                    }
                  >
                    {m.text}
                    <small>
                      {m.author === state.role
                        ? "You"
                        : m.author === "recruiter"
                          ? "Hiring team"
                          : active.name}{" "}
                      ·{" "}
                      {formatDate(m.date, {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </small>
                  </div>
                ))}
              {!state.messages.some((m) => m.applicationId === active.id) && (
                <Empty
                  title="Start with a hello"
                  detail="A clear question or useful update can make the next step easier."
                />
              )}
            </div>
            {state.role === "recruiter" && (
              <div style={{ padding: "0 20px 12px" }}>
                <select
                  aria-label="Insert a message template"
                  value=""
                  style={{ fontSize: 12 }}
                  onChange={(e) =>
                    setText(
                      state.templates.find((t) => t.id === e.target.value)
                        ?.body || "",
                    )
                  }
                >
                  <option value="">Insert a message template</option>
                  {state.templates.map((t) => (
                    <option value={t.id} key={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <form className="chat-compose" onSubmit={send}>
              <input
                aria-label="Your message"
                placeholder="Write a thoughtful message…"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={2000}
                required
              />
              <Button icon="send" type="submit" disabled={!text.trim()}>
                Send
              </Button>
            </form>
          </div>
        ) : (
          <Empty
            title="No conversations yet"
            detail="Apply for a role to open a conversation with the hiring team."
          />
        )}
      </section>
      <p className="privacy-note">
        Messages are saved in this browser demo. They do not send email or
        contact real recruiters.
      </p>
    </>
  );
}

function Templates({ state, update, notify }: Props) {
  const [editing, setEditing] = useState<{
    id: string;
    name: string;
    body: string;
  } | null>(null);
  const [show, setShow] = useState(false);
  const save = (event: FormEvent<HTMLFormElement>) => {
    const f = formValues(event);
    const item = {
      id: editing?.id || uid(),
      name: String(f.get("name")).trim(),
      body: String(f.get("body")).trim(),
    };
    update((s) => ({
      ...s,
      templates: s.templates.some((t) => t.id === item.id)
        ? s.templates.map((t) => (t.id === item.id ? item : t))
        : [...s.templates, item],
    }));
    setShow(false);
    notify("Message template saved.");
  };
  return (
    <>
      <Heading
        eyebrow="A LITTLE LESS REPETITION"
        title="Thoughtful words, ready to use"
        description="Save reusable updates and personalize them inside any conversation."
        actions={
          <Button
            icon="plus"
            onClick={() => {
              setEditing(null);
              setShow(true);
            }}
          >
            Create a template
          </Button>
        }
      />
      <div className="cards">
        {state.templates.map((t) => (
          <article className="list-card" key={t.id}>
            <span className="stat-icon green">
              <Icon name="templates" />
            </span>
            <h2 style={{ marginTop: 20 }}>{t.name}</h2>
            <p>{t.body}</p>
            <div className="action-row">
              <button
                className="text-link"
                onClick={() => {
                  setEditing(t);
                  setShow(true);
                }}
              >
                Edit template
              </button>
              <button
                className="icon-button"
                aria-label={"Delete " + t.name}
                onClick={() => {
                  update((s) => ({
                    ...s,
                    templates: s.templates.filter((x) => x.id !== t.id),
                  }));
                  notify("Template removed.");
                }}
              >
                <Icon name="delete" size={17} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {show && (
        <Modal
          title={editing ? "Edit template" : "Create a template"}
          onClose={() => setShow(false)}
        >
          <form onSubmit={save}>
            <Field label="Template name">
              <input
                name="name"
                defaultValue={editing?.name}
                required
                maxLength={80}
              />
            </Field>
            <Field label="Message">
              <textarea
                name="body"
                defaultValue={editing?.body}
                required
                minLength={10}
                maxLength={2000}
              />
            </Field>
            <div className="form-actions">
              <Button secondary onClick={() => setShow(false)}>
                Cancel
              </Button>
              <Button type="submit">Save template</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Profile({ state, update, notify }: Props) {
  const profile = state[state.role];
  const [reset, setReset] = useState(false);
  const save = (event: FormEvent<HTMLFormElement>) => {
    const f = formValues(event);
    const updated = {
      name: String(f.get("name")).trim(),
      email: String(f.get("email")).trim(),
      headline: String(f.get("headline")).trim(),
      location: String(f.get("location")).trim(),
      skills: String(f.get("skills")).trim(),
      bio: String(f.get("bio")).trim(),
    };
    update((s) => ({
      ...s,
      [state.role]: updated,
      applications:
        state.role === "candidate"
          ? s.applications.map((a) =>
              a.candidateId === "candidate1"
                ? { ...a, name: updated.name, email: updated.email }
                : a,
            )
          : s.applications,
    }));
    notify("Your profile has been saved.");
  };
  return (
    <>
      <Heading
        eyebrow="THE PERSON BEHIND THE APPLICATION"
        title="Your profile"
        description="A useful introduction, in your own words."
      />
      <div className="grid-main">
        <section className="panel">
          <div className="profile-header">
            <Avatar name={profile.name} size="large" />
            <div>
              <h2>{profile.name}</h2>
              <p>{profile.headline}</p>
            </div>
          </div>
          <form onSubmit={save} key={state.role}>
            <div className="form-row">
              <Field label="Full name">
                <input
                  name="name"
                  defaultValue={profile.name}
                  required
                  maxLength={80}
                />
              </Field>
              <Field label="Email">
                <input
                  name="email"
                  defaultValue={profile.email}
                  type="email"
                  required
                  maxLength={100}
                />
              </Field>
            </div>
            <Field label="Headline">
              <input
                name="headline"
                defaultValue={profile.headline}
                required
                maxLength={150}
              />
            </Field>
            <div className="form-row">
              <Field label="Location">
                <input
                  name="location"
                  defaultValue={profile.location}
                  maxLength={100}
                />
              </Field>
              <Field label="Skills, separated by commas">
                <input
                  name="skills"
                  defaultValue={profile.skills}
                  maxLength={300}
                />
              </Field>
            </div>
            <Field label="About you">
              <textarea
                name="bio"
                defaultValue={profile.bio}
                maxLength={1000}
              />
            </Field>
            <div className="form-actions">
              <Button type="submit">Save profile</Button>
            </div>
          </form>
        </section>
        <div className="stack">
          <section className="panel">
            <h2>Your data, your browser</h2>
            <p className="small muted">
              This frontend demo saves your changes locally. Export a copy
              before clearing your browser data.
            </p>
            <Button
              secondary
              icon="download"
              onClick={() => exportJson("eztrack-workspace.json", state)}
            >
              Export workspace
            </Button>
          </section>
          <section className="panel">
            <h2>A fresh start</h2>
            <p className="small muted">
              Restore the original fictional examples and clear your changes in
              this browser.
            </p>
            <Button secondary onClick={() => setReset(true)}>
              Reset demo data
            </Button>
          </section>
        </div>
      </div>
      {reset && (
        <Modal
          title="Restore the sample workspace?"
          onClose={() => setReset(false)}
        >
          <p className="small muted">
            Your local edits, applications, messages, and interviews will be
            replaced. Export a copy first if you want to keep them.
          </p>
          <div className="form-actions">
            <Button secondary onClick={() => setReset(false)}>
              Keep my changes
            </Button>
            <Button
              danger
              onClick={() => {
                update(seed());
                setReset(false);
                go("/overview");
                notify("Sample workspace restored.");
              }}
            >
              Restore sample data
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default function App() {
  const [state, update, storageError] = useStore<State>(
    "eztrack.frontend.v1",
    seed,
  );
  const route = useRoute();
  const path = route.split("?")[0];
  const [toast, setToast] = useState("");
  const [mobile, setMobile] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const nav = [
    { path: "/overview", label: "Overview", icon: "dashboard" },
    {
      path: "/jobs",
      label: state.role === "candidate" ? "Find opportunities" : "Job postings",
      icon: "jobs",
    },
    {
      path: "/applications",
      label: state.role === "candidate" ? "My applications" : "Candidates",
      icon: "applications",
    },
    { path: "/interviews", label: "Interviews", icon: "calendar" },
    { path: "/messages", label: "Messages", icon: "messages" },
    ...(state.role === "recruiter"
      ? [{ path: "/templates", label: "Templates", icon: "templates" }]
      : []),
    { path: "/profile", label: "My profile", icon: "profile" },
  ];
  const props: Props = { state, update, notify: setToast };
  const active = nav.find((n) => path.startsWith(n.path));
  const profile = state[state.role];
  let page;
  if (path === "/overview") page = <Overview {...props} />;
  else if (path === "/jobs") page = <Jobs key={route} {...props} />;
  else if (path === "/applications") page = <Applications {...props} />;
  else if (path.startsWith("/applications/"))
    page = <ApplicationDetail key={path} id={path.split("/")[2]} {...props} />;
  else if (path === "/interviews") page = <Interviews key={path} {...props} />;
  else if (path === "/messages") page = <Messages key={route} {...props} />;
  else if (path === "/templates" && state.role === "recruiter")
    page = <Templates {...props} />;
  else if (path === "/profile") page = <Profile {...props} />;
  else
    page = (
      <Empty
        title="That page isn’t here"
        detail="Return to your overview to continue your journey."
        action={<Button onClick={() => go("/overview")}>Open overview</Button>}
      />
    );
  return (
    <div className="app eztrack">
      <div
        className={"overlay " + (mobile ? "open" : "")}
        onClick={() => setMobile(false)}
      />
      <aside className={"sidebar " + (mobile ? "open" : "")}>
        <a href="#/overview" className="brand">
          <span className="brand-mark">e</span>EZ
          <span className="brand-light">Track</span>
        </a>
        <div className="workspace-switch">
          <span className="avatar small">
            <Icon
              name={state.role === "candidate" ? "profile" : "company"}
              size={15}
            />
          </span>
          <div>
            <strong>
              {state.role === "candidate"
                ? "My career workspace"
                : "Recruiter workspace"}
            </strong>
            <small>Clarity at every step</small>
          </div>
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav className="nav-links">
          {nav.map((n) => (
            <a
              key={n.path}
              href={"#" + n.path}
              onClick={() => setMobile(false)}
              className={
                "nav-link " + (path.startsWith(n.path) ? "active" : "")
              }
            >
              <Icon name={n.icon} />
              {n.label}
              {n.path === "/applications" && (
                <small>
                  {
                    state.applications.filter(
                      (a) =>
                        state.role === "recruiter" ||
                        a.candidateId === "candidate1",
                    ).length
                  }
                </small>
              )}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="side-tip">
            <Icon name="leaf" size={23} />
            <h3>A calmer way to find what’s next.</h3>
            <p>
              One timeline. Clear updates.
              <br />A little less uncertainty.
            </p>
          </div>
          <a href="#/profile" className="user-chip">
            <Avatar name={profile.name} />
            <div>
              <strong>{profile.name}</strong>
              <small>
                {state.role === "candidate"
                  ? "Your next chapter starts here"
                  : "People first. Always."}
              </small>
            </div>
          </a>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Icon name="menu" />
            </button>
            <span>Workspace</span>
            <span>/</span>
            <strong>{active?.label || "Application details"}</strong>
          </div>
          <div className="topbar-right">
            <form
              className="top-search"
              onSubmit={(e) => {
                e.preventDefault();
                go("/jobs?q=" + encodeURIComponent(globalSearch));
              }}
            >
              <Icon name="search" size={17} />
              <input
                aria-label="Search opportunities globally"
                placeholder="Find an opportunity…"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
              />
            </form>
            <select
              className="compact-select view-switch"
              aria-label="Preview as"
              value={state.role}
              onChange={(e) => {
                update((s) => ({
                  ...s,
                  role: e.target.value as State["role"],
                }));
                go("/overview");
                setMobile(false);
              }}
            >
              <option value="candidate">Candidate view</option>
              <option value="recruiter">Recruiter view</option>
            </select>
            <button
              className="icon-button notification-button"
              aria-label="Open notifications"
              onClick={() => setNotifications((v) => !v)}
            >
              <Icon name="bell" />
              {state.notifications.some((n) => !n.read) && (
                <span className="unread-dot" />
              )}
            </button>
            <a href="#/profile">
              <Avatar name={profile.name} />
            </a>
          </div>
        </header>
        {notifications && (
          <div className="notification-panel">
            <div className="section-head">
              <h2>Updates for you</h2>
              <button
                className="text-link"
                onClick={() =>
                  update((s) => ({
                    ...s,
                    notifications: s.notifications.map((n) => ({
                      ...n,
                      read: true,
                    })),
                  }))
                }
              >
                Mark all read
              </button>
            </div>
            {state.notifications
              .slice()
              .reverse()
              .slice(0, 6)
              .map((n) => (
                <p key={n.id}>
                  {n.text}
                  <br />
                  <small>{formatDate(n.date)}</small>
                </p>
              ))}
            <button
              className="text-link"
              onClick={() => setNotifications(false)}
            >
              Close updates
            </button>
          </div>
        )}
        <main className="content">
          {storageError && (
            <div className="notice warning" role="alert">
              {storageError}
            </div>
          )}
          {page}
          <footer className="page-footer">
            <span>EZTrack · A clearer hiring journey.</span>
            <span>
              Interactive frontend demo · Changes stay in this browser
            </span>
          </footer>
        </main>
      </div>
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
