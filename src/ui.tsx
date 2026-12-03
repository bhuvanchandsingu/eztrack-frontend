import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Layers3,
  CalendarDays,
  MessagesSquare,
  FileText,
  UserRound,
  Search,
  Bell,
  Plus,
  X,
  Menu,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Bookmark,
  MapPin,
  Clock3,
  SlidersHorizontal,
  Settings2,
  Heart,
  Package,
  Repeat2,
  Grid2x2,
  LayoutList,
  GraduationCap,
  Trash2,
  Pencil,
  Send,
  CheckCircle2,
  AlertCircle,
  Download,
  Copy,
  Building2,
  ShieldCheck,
  Leaf,
  BookOpen,
  Monitor,
  LampDesk,
  Bike,
  Armchair,
  Headphones,
  Circle,
} from "lucide-react";

const iconMap = {
  dashboard: LayoutDashboard,
  jobs: BriefcaseBusiness,
  applications: Layers3,
  calendar: CalendarDays,
  messages: MessagesSquare,
  templates: FileText,
  profile: UserRound,
  search: Search,
  bell: Bell,
  plus: Plus,
  close: X,
  menu: Menu,
  down: ChevronDown,
  left: ChevronLeft,
  right: ChevronRight,
  check: Check,
  save: Bookmark,
  pin: MapPin,
  clock: Clock3,
  filters: SlidersHorizontal,
  settings: Settings2,
  heart: Heart,
  package: Package,
  swap: Repeat2,
  grid: Grid2x2,
  list: LayoutList,
  campus: GraduationCap,
  delete: Trash2,
  edit: Pencil,
  send: Send,
  success: CheckCircle2,
  error: AlertCircle,
  download: Download,
  copy: Copy,
  company: Building2,
  shield: ShieldCheck,
  leaf: Leaf,
  books: BookOpen,
  electronics: Monitor,
  home: LampDesk,
  bike: Bike,
  furniture: Armchair,
  audio: Headphones,
};
export function Icon({ name, size = 19 }: { name: string; size?: number }) {
  const Glyph = iconMap[name as keyof typeof iconMap] || Circle;
  return <Glyph size={size} strokeWidth={1.7} aria-hidden="true" />;
}
export const uid = () => crypto.randomUUID();
export const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const formatDate = (
  value: string,
  options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
) =>
  new Date(
    value.length === 10 ? value + "T12:00:00" : value,
  ).toLocaleDateString("en-US", options);
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase();
export function useRoute() {
  const [route, setRoute] = useState(
    () => location.hash.slice(1) || "/overview",
  );
  useEffect(() => {
    const change = () => setRoute(location.hash.slice(1) || "/overview");
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return route;
}
export const go = (route: string) => {
  location.hash = route;
};
export function useStore<T>(key: string, initial: () => T) {
  const [storageError, setStorageError] = useState("");
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial();
    } catch {
      return initial();
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      setStorageError("");
    } catch {
      setStorageError(
        "Your browser could not save the latest changes. Keep this tab open or export your data before closing it.",
      );
    }
  }, [state, key]);
  return [state, setState, storageError] as const;
}
export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className={"modal " + (wide ? "wide-modal" : "")}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="modal-head">
        <h2>{title}</h2>
        <button
          className="icon-button"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Button({
  children,
  onClick,
  secondary = false,
  danger = false,
  icon,
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  secondary?: boolean;
  danger?: boolean;
  icon?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={
        "button " + (secondary ? "secondary " : "") + (danger ? "danger" : "")
      }
      onClick={onClick}
    >
      {icon && <Icon name={icon} size={17} />}
      <span>{children}</span>
    </button>
  );
}
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={"badge " + tone}>{children}</span>;
}
export function Empty({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-symbol">
        <Icon name="package" size={30} />
      </span>
      <h3>{title}</h3>
      <p>{detail}</p>
      {action}
    </div>
  );
}
export function Heading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">{actions}</div>
    </div>
  );
}
export function Stat({
  label,
  value,
  detail,
  icon,
  tone = "green",
}: {
  label: string;
  value: ReactNode;
  detail: string;
  icon: string;
  tone?: string;
}) {
  return (
    <div className="stat">
      <div className="stat-top">
        <span>{label}</span>
        <span className={"stat-icon " + tone}>
          <Icon name={icon} />
        </span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function SearchBox({
  value,
  onChange,
  placeholder = "Search…",
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="searchbox">
      <Icon name="search" size={18} />
      <input
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          className="icon-button"
          onClick={() => onChange("")}
        >
          <Icon name="close" size={15} />
        </button>
      )}
    </label>
  );
}
export function Avatar({
  name,
  size = "normal",
}: {
  name: string;
  size?: "normal" | "large" | "small";
}) {
  return (
    <span className={"avatar " + size} aria-label={name}>
      {initials(name)}
    </span>
  );
}
export function Toast({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 4200);
    return () => clearTimeout(timer);
  }, [message, onClose]);
  return message ? (
    <div className="toast" role="status">
      <Icon name="success" size={20} />
      {message}
      <button
        aria-label="Dismiss message"
        className="icon-button"
        onClick={onClose}
      >
        <Icon name="close" size={15} />
      </button>
    </div>
  ) : null;
}
export function exportJson(filename: string, data: unknown) {
  downloadBlob(filename, JSON.stringify(data, null, 2), "application/json");
}
export function downloadBlob(
  filename: string,
  content: string,
  type = "text/csv",
) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function csv(rows: unknown[][]) {
  return rows
    .map((row) =>
      row
        .map((value) => {
          let s = String(value ?? "");
          if (/^[=+@]/.test(s.trimStart())) s = "'" + s;
          return '"' + s.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
}
export const formValues = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  return new FormData(event.currentTarget);
};
export function Pagination({
  page,
  total,
  pageSize = 8,
  onChange,
}: {
  page: number;
  total: number;
  pageSize?: number;
  onChange: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const safe = Math.min(page, pages);
  return (
    <div className="pagination">
      <span>
        {total === 0
          ? "No results"
          : `${(safe - 1) * pageSize + 1}–${Math.min(safe * pageSize, total)} of ${total}`}
      </span>
      <div>
        <button
          className="icon-button"
          aria-label="Previous page"
          disabled={safe <= 1}
          onClick={() => onChange(safe - 1)}
        >
          <Icon name="left" />
        </button>
        <span>
          Page {safe} of {pages}
        </span>
        <button
          className="icon-button"
          aria-label="Next page"
          disabled={safe >= pages}
          onClick={() => onChange(safe + 1)}
        >
          <Icon name="right" />
        </button>
      </div>
    </div>
  );
}
export function Calendar({
  events,
  selected,
  onSelect,
}: {
  events: { date: string; title: string }[];
  selected: string;
  onSelect: (date: string) => void;
}) {
  const [month, setMonth] = useState(() => new Date());
  const year = month.getFullYear(),
    m = month.getMonth();
  const first = new Date(year, m, 1).getDay(),
    length = new Date(year, m + 1, 0).getDate();
  return (
    <section className="panel">
      <div className="section-head">
        <h2>
          {month.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="flex">
          <button
            className="icon-button"
            aria-label="Previous month"
            onClick={() => setMonth(new Date(year, m - 1, 1))}
          >
            <Icon name="left" />
          </button>
          <button
            className="icon-button"
            aria-label="Next month"
            onClick={() => setMonth(new Date(year, m + 1, 1))}
          >
            <Icon name="right" />
          </button>
        </div>
      </div>
      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => (
          <div className="weekday" key={x}>
            {x}
          </div>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <div key={"empty" + i} />
        ))}
        {Array.from({ length }, (_, i) => {
          const date = `${year}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
          const items = events.filter((e) => e.date.slice(0, 10) === date);
          return (
            <button
              key={date}
              className={
                "calendar-day " +
                (selected === date ? "selected " : "") +
                (day() === date ? "today" : "")
              }
              aria-label={
                formatDate(date, { month: "long", day: "numeric" }) +
                ": " +
                items.length +
                " events"
              }
              onClick={() => onSelect(date)}
            >
              <span>{i + 1}</span>
              {items.slice(0, 2).map((e, j) => (
                <small key={j} title={e.title}>
                  {e.title}
                </small>
              ))}
              {items.length > 2 && <small>+{items.length - 2} more</small>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
