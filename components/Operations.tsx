"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, CalendarDays, CheckCircle2, Clock3, Info, Mail, MapPin, MessageSquare } from "lucide-react";
import { days as week, type Day, type ScheduleSlot, type SubmissionResult } from "@/lib/model";
import { Dropdown } from "./Dropdown";
import { useResource, useSite } from "@/components/site-context";
import { ResourceState, SectionIntro } from "@/components/ui";

function displayFormats(locale: string) {
  const number = new Intl.NumberFormat(locale);
  const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });

  return {
    number: (value: number) => number.format(value),
    time: (value: string) => {
      const [hour, minute] = value.split(":").map(Number);
      return clock.format(Date.UTC(2000, 0, 1, hour, minute));
    },
  };
}

const formats = { ar: displayFormats("ar-EG"), en: displayFormats("en-EG") };

function useFormats() {
  const { lang } = useSite();
  return formats[lang];
}

function Price({ value }: { value: number }) {
  const { t } = useSite();
  const { number } = useFormats();

  return <span className="ops-price"><bdi>{number(value)}</bdi> <span>{t("ops.currency")}</span></span>;
}

export function PlansPage() {
  const { branch, setBranch, t, pick, href } = useSite();
  const branches = useResource("branches");
  const plans = useResource("plans");

  return (
    <>
      <SectionIntro id="plans-heading" eyebrow={t("ops.plans_kicker")} title={t("ops.plans_title")} description={t("ops.plans_description")} />
      <div className="shell-width ops-content">
        {branches.data && plans.data ? (
          <div className="ops-plans">
            <div className="ops-branch-picker" role="group" aria-label={t("ops.branch_filter")}>
              {branches.data.map(item => <button key={item.id} type="button" aria-pressed={branch === item.id} onClick={() => setBranch(item.id)}><MapPin size={17} aria-hidden />{pick(item.name)}</button>)}
            </div>
            <div className="ops-plans-layout">
              <section className="panel ops-rates" aria-labelledby="membership-rates">
                <h3 className="ops-subtitle" id="membership-rates">{t("ops.plan_rates")}</h3>
                <table className="ops-price-table" aria-labelledby="membership-rates">
                  <thead><tr><th scope="col">{t("ops.plan_name")}</th><th scope="col">{t("ops.price")}</th></tr></thead>
                  <tbody>
                    {plans.data.items.map(plan => (
                      <tr key={plan.id}>
                        <th scope="row"><span>{pick(plan.name)}</span>{plan.note && <small>{pick(plan.note)}</small>}</th>
                        <td><Price value={plan.prices[branch]} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <div className="ops-plan-aside">
                <section className="panel ops-payment" aria-labelledby="membership-payment">
                  <Info size={23} aria-hidden />
                  <div>
                    <h3 className="ops-subtitle" id="membership-payment">{t("ops.payment")}</h3>
                    <p>{pick(plans.data.note)}</p>
                  </div>
                </section>
                <section className="panel ops-add-ons" aria-labelledby="membership-add-ons">
                  <h3 className="ops-subtitle" id="membership-add-ons">{t("ops.add_ons")}</h3>
                  <ul className="ops-addon-list">
                    {plans.data.addOns.filter(item => !item.branchId || item.branchId === branch).map(item => (
                      <li key={item.id}>
                        <div><strong>{pick(item.name)}</strong>{item.period && <small>{pick(item.period)}</small>}</div>
                        <Price value={item.price} />
                      </li>
                    ))}
                  </ul>
                  <a className="button button--primary ops-action" href={href("trial")}>{t("ops.book_class")}<ArrowUpRight size={18} aria-hidden /></a>
                </section>
              </div>
            </div>
          </div>
        ) : <ResourceState error={branches.error || plans.error} retry={() => { branches.retry(); plans.retry(); }} />}
      </div>
    </>
  );
}

function TimeRange({ slot }: { slot: ScheduleSlot }) {
  const { time } = useFormats();

  return (
    <span className="ops-time">
      <Clock3 size={15} aria-hidden />
      <span><time dateTime={slot.start}><bdi>{time(slot.start)}</bdi></time> <span aria-hidden="true">–</span> <time dateTime={slot.end}><bdi>{time(slot.end)}</bdi></time></span>
    </span>
  );
}

export function ClassesPage() {
  const { branch, setBranch, t, pick, href } = useSite();
  const { number } = useFormats();
  const [day, setDay] = useState<Day | "all">(week[0]);
  const [type, setType] = useState("all");
  const branches = useResource("branches");
  const classes = useResource("classes");
  const schedule = useResource("schedule");
  const trainers = useResource("trainers");

  const branchClasses = classes.data?.filter(item => item.branchId === branch) ?? [];
  const selectedType = branchClasses.some(item => item.id === type) ? type : "all";
  const slots = schedule.data?.filter(slot => slot.branchId === branch && (selectedType === "all" || selectedType === slot.classId)) ?? [];
  const days = (day === "all" ? week : [day]).flatMap(value => {
    const entries = slots.filter(slot => slot.day === value).sort((first, second) => first.start.localeCompare(second.start));
    return entries.length ? [{ day: value, entries }] : [];
  });
  const names = new Map(classes.data?.map(item => [item.id, item]));
  const coaches = new Map(trainers.data?.map(item => [item.id, item]));

  return (
    <>
      <SectionIntro id="classes-heading" eyebrow={t("ops.classes_kicker")} title={t("ops.classes_title")} description={t("ops.classes_description")} />
      <div className="shell-width ops-content">
        {branches.data && classes.data && schedule.data && trainers.data ? (
          <>
            <fieldset className="panel ops-filters">
              <legend className="ops-filter-legend">{t("ops.filters")}</legend>
              <Dropdown
                id="ops-filter-branch"
                label={t("ops.branch")}
                value={branch}
                onChange={next => { setBranch(next === "mandara" ? "mandara" : "smouha"); setType("all"); }}
                options={branches.data.map(item => ({ value: item.id, label: pick(item.name) }))}
              />
              <Dropdown
                id="ops-filter-type"
                label={t("ops.type")}
                value={selectedType}
                onChange={setType}
                options={[{ value: "all", label: t("ops.all_classes") }, ...branchClasses.map(item => ({ value: item.id, label: pick(item.name) }))]}
              />
            </fieldset>
            <div className="ops-daybar">
              <span className="ops-daybar-label" id="ops-day-label">{t("ops.day")}</span>
              <div className="ops-daychips" role="group" aria-labelledby="ops-day-label">
                {(["all", ...week] as (Day | "all")[]).map(value => (
                  <button type="button" key={value} className={"ops-daychip" + (day === value ? " is-on" : "")} aria-pressed={day === value} onClick={() => setDay(value)}>{value === "all" ? t("ops.all_days") : t(`ops.${value}`)}</button>
                ))}
              </div>
            </div>
            <div className="ops-timetable" aria-live="polite">
              {days.length === 0 ? <p className="panel ops-empty">{t("ops.no_classes")}</p> : days.map(dayGroup => (
                <section className="panel ops-day" key={dayGroup.day} aria-labelledby={`day-${dayGroup.day}`}>
                  <h3 id={`day-${dayGroup.day}`}><CalendarDays size={19} aria-hidden />{t(`ops.${dayGroup.day}`)}</h3>
                  <ul>
                    {dayGroup.entries.map(slot => {
                      const item = names.get(slot.classId);
                      const coach = coaches.get(slot.trainerId);
                      return item ? (
                        <li key={slot.id}>
                          <TimeRange slot={slot} />
                          <h4>{pick(item.name)}</h4>
                          {coach && <p>{pick(coach.name)}</p>}
                        </li>
                      ) : null;
                    })}
                  </ul>
                </section>
              ))}
            </div>
            <section className="ops-directory" aria-labelledby="class-directory">
              <div className="ops-heading-row">
                <h3 className="ops-subtitle" id="class-directory">{t("ops.classes_list")}</h3>
                <a className="button button--primary ops-action" href={href("trial")}>{t("ops.book_class")}<ArrowUpRight size={18} aria-hidden /></a>
              </div>
              <ul className="ops-class-grid">
                {branchClasses.map(item => {
                  const coach = coaches.get(item.trainerId);

                  return (
                    <li className="panel ops-class-card" key={item.id}>
                      <h4>{pick(item.name)}</h4>
                      <p className="ops-class-meta"><span>{pick(item.level)}</span><span><bdi>{number(item.duration)}</bdi> {t("ops.minutes")}</span></p>
                      {item.description && <p>{pick(item.description)}</p>}
                      {coach && <p className="ops-class-coach">{pick(coach.name)}</p>}
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        ) : <ResourceState error={branches.error || classes.error || schedule.error || trainers.error} retry={() => { branches.retry(); classes.retry(); schedule.retry(); trainers.retry(); }} />}
      </div>
    </>
  );
}

type FormName = "contact" | "trial";
type Fields = Record<string, string>;

function validate(kind: FormName, values: Fields): Fields {
  const errors: Fields = {};
  const nameLength = values.name?.length ?? 0;
  if (nameLength < 2) errors.name = nameLength ? "ops.field_name" : "ops.field_required";
  if (nameLength > 100) errors.name = "ops.field_too_long";

  if (values.phone) {
    values.phone = values.phone.normalize("NFKC").replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 0x0f));
    const number = values.phone.replace(/[\s().-]/g, "");
    if (!/^\+?\d{8,15}$/.test(number)) errors.phone = "ops.field_phone";
  }

  if (kind === "contact") {
    if (!values.email) errors.email = "ops.field_required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "ops.field_email";
    if (!values.message) errors.message = "ops.field_required";
    else if (values.message.length < 10) errors.message = "ops.field_message";
    else if (values.message.length > 2000) errors.message = "ops.field_too_long";
  } else {
    if (!values.phone) errors.phone = "ops.field_required";
    if (!values.branch) errors.branch = "ops.field_required";
    if (!values.preferredClass) errors.preferredClass = "ops.field_required";
  }

  return errors;
}

function useSubmission(kind: FormName) {
  const running = useRef(false);
  const [status, setStatus] = useState<"pending" | "success" | "error" | null>(null);
  const [errors, setErrors] = useState<Fields>({});

  function showErrors(form: HTMLFormElement, errors: Fields) {
    setErrors(errors);
    const control = form.elements.namedItem(Object.keys(errors)[0]);
    if (control instanceof HTMLElement) control.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (running.current) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(Array.from(new FormData(form), ([name, value]) => [name, String(value).trim()]));
    const errors = validate(kind, values);
    if (Object.keys(errors).length) {
      setStatus(null);
      showErrors(form, errors);
      return;
    }

    setErrors({});
    setStatus("pending");
    running.current = true;
    try {
      const response = await fetch(`/api/${kind}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const result = await response.json() as SubmissionResult;
      if (response.ok && result.ok) {
        form.reset();
        setStatus("success");
      } else if (!result.ok && result.fields && Object.keys(result.fields).length) {
        setStatus(null);
        showErrors(form, Object.fromEntries(Object.entries(result.fields).map(([key, value]) => [key, `ops.field_${value}`])));
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      running.current = false;
    }
  }

  function input(name: string) {
    const id = `request-${name}`;
    return { name, id, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `${id}-error` : undefined };
  }

  function clear() {
    setStatus(null);
    setErrors({});
  }

  return { status, errors, input, submit, clear };
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  const { t } = useSite();

  return (
    <div className="ops-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <span id={`${id}-error`} className="ops-field-error">{t(error)}</span>}
    </div>
  );
}

function SubmissionFooter({ kind, status }: { kind: FormName; status: ReturnType<typeof useSubmission>["status"] }) {
  const { t } = useSite();
  const isTrial = kind === "trial";

  return (
    <>
      <button type="submit" className="button button--primary ops-submit" disabled={status === "pending"}>{t(status === "pending" ? "ops.sending" : "ops.send_request")}</button>
      {status === "success" && <p className="ops-form-status" role="status"><CheckCircle2 size={20} aria-hidden />{t(isTrial ? "ops.trial_success" : "ops.message_success")}</p>}
      {status === "error" && <p className="ops-form-status ops-field-error" role="alert">{t("ops.submit_error")}</p>}
    </>
  );
}

function GenderField() {
  const { lang } = useSite();
  const ar = lang === "ar";
  const [gender, setGender] = useState("");

  return (
    <Field id="request-gender" label={ar ? "النوع" : "Gender"}>
      <Dropdown
        id="request-gender"
        name="gender"
        value={gender}
        onChange={setGender}
        placeholder={ar ? "اختار" : "Select"}
        options={[{ value: "Male", label: ar ? "ذكر" : "Male" }, { value: "Female", label: ar ? "أنثى" : "Female" }]}
      />
    </Field>
  );
}

function RequestForm() {
  const { t, pick, branch, setBranch } = useSite();
  const [purpose, setPurpose] = useState<FormName>("trial");
  const form = useSubmission(purpose);
  const branches = useResource("branches");
  const classes = useResource("classes");
  const [preferred, setPreferred] = useState("");
  const lastBranch = useRef(branch);
  const booking = purpose === "trial";

  useEffect(() => {
    if (lastBranch.current !== branch) {
      lastBranch.current = branch;
      setPreferred("");
    }
  }, [branch]);

  useEffect(() => {
    if (form.status === "success") setPreferred("");
  }, [form.status]);

  if (booking && (!branches.data || !classes.data)) {
    return <ResourceState error={branches.error || classes.error} retry={() => { branches.retry(); classes.retry(); }} />;
  }

  function choose(next: FormName) {
    if (next === purpose) return;
    form.clear();
    setPurpose(next);
  }

  return (
    <form className="ops-form" noValidate onSubmit={form.submit} aria-labelledby="request-heading">
      <div className="ops-choice" role="group" aria-label={t("ops.purpose")}>
        <button type="button" className="ops-choice-btn" aria-pressed={booking} onClick={() => choose("trial")}>
          <CalendarDays size={18} aria-hidden /><span>{t("ops.purpose_trial")}</span>
        </button>
        <button type="button" className="ops-choice-btn" aria-pressed={!booking} onClick={() => choose("contact")}>
          <MessageSquare size={18} aria-hidden /><span>{t("ops.purpose_question")}</span>
        </button>
      </div>
      <Field id="request-name" label={t("ops.name")} error={form.errors.name}><input {...form.input("name")} autoComplete="name" required maxLength={100} /></Field>
      <div className="ops-row">
        <Field id="request-phone" label={booking ? t("ops.phone") : t("ops.phone_optional")} error={form.errors.phone}>
          <input {...form.input("phone")} type="tel" autoComplete="tel" required={booking} maxLength={30} dir="ltr" />
        </Field>
        <GenderField />
      </div>
      {booking ? (
        <div className="ops-row">
          <Field id="request-branch" label={t("ops.branch")} error={form.errors.branch}>
            <Dropdown
              id="request-branch"
              name="branch"
              value={branch}
              onChange={next => setBranch(next === "mandara" ? "mandara" : "smouha")}
              options={(branches.data ?? []).map(item => ({ value: item.id, label: pick(item.name) }))}
              invalid={Boolean(form.errors.branch)}
              describedBy={form.errors.branch ? "request-branch-error" : undefined}
            />
          </Field>
          <Field id="request-preferredClass" label={t("ops.preferred_class")} error={form.errors.preferredClass}>
            <Dropdown
              id="request-preferredClass"
              name="preferredClass"
              value={preferred}
              onChange={setPreferred}
              placeholder={t("ops.select_class")}
              options={(classes.data ?? []).filter(item => item.branchId === branch).map(item => ({ value: item.id, label: pick(item.name) }))}
              invalid={Boolean(form.errors.preferredClass)}
              describedBy={form.errors.preferredClass ? "request-preferredClass-error" : undefined}
            />
          </Field>
        </div>
      ) : (
        <>
          <Field id="request-email" label={t("ops.email")} error={form.errors.email}><input {...form.input("email")} type="email" autoComplete="email" required maxLength={254} dir="ltr" /></Field>
          <Field id="request-message" label={t("ops.message")} error={form.errors.message}><textarea {...form.input("message")} required maxLength={2000} rows={3} /></Field>
        </>
      )}
      <SubmissionFooter kind={purpose} status={form.status} />
    </form>
  );
}

export function ContactPage() {
  const { gym, pick, t } = useSite();
  const branches = useResource("branches");
  return (
    <>
      <SectionIntro id="contact-heading" eyebrow={t("ops.contact_kicker")} title={t("ops.contact_title")} description={t("ops.contact_description")} />
      <div className="shell-width ops-content ops-contact-layout">
        <section className="panel ops-form-card" id="trial" aria-labelledby="request-heading">
          <h3 id="request-heading" className="ops-subtitle">{t("ops.form_title")}</h3>
          <p>{t("ops.form_note")}</p>
          <RequestForm />
        </section>
        <div className="panel ops-contact-strip">
          {branches.data?.map(item => (
            <div key={item.id} className="ops-strip-item">
              <span className="ops-contact-icon"><MapPin size={18} aria-hidden /></span>
              <span className="ops-contact-text"><span>{pick(item.name)}</span><a href={`tel:${item.phone.replace(/[^+\d]/g, "")}`}><bdi dir="ltr">{item.phone}</bdi></a></span>
            </div>
          ))}
          <div className="ops-strip-item">
            <span className="ops-contact-icon"><Mail size={18} aria-hidden /></span>
            <span className="ops-contact-text"><span>{t("ops.email")}</span><a href={`mailto:${gym.email}`}><bdi dir="ltr">{gym.email}</bdi></a></span>
          </div>
          {!branches.data && <ResourceState error={branches.error} retry={branches.retry} />}
        </div>
      </div>
    </>
  );
}
