"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, CircleAlert, Pencil, Save, Target, Wrench } from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { useSubmitLock } from "@/lib/useSubmitLock";
import LoadError from "@/components/ui/LoadError";

const statusStyle = {
  done: { label: "Done", badge: "skeu-badge-green", Icon: Check },
  in_progress: { label: "In progress", badge: "skeu-badge-amber", Icon: Wrench },
  missing: { label: "Missing", badge: "skeu-badge-red", Icon: CircleAlert },
};

// Day 13: a student who already has a goal sees the report first; the role list only opens
// with "Change goal" (and is only loaded then, which saves a request on most visits).
function SkillGapContent() {
  const { user, token, updateUser } = useAuth();
  const [choosing, setChoosing] = useState(!user.targetRole);
  const [roles, setRoles] = useState(null); // null = not loaded yet
  const [selected, setSelected] = useState(user.targetRole || "");
  const [gap, setGap] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const lock = useSubmitLock();
  const gapRoleId = gap?.role.id;

  // The report for the saved goal (skipped when it is already on screen, e.g. right after "Save goal").
  useEffect(() => {
    if (!user.targetRole || gapRoleId === user.targetRole) return;
    let active = true;
    apiRequest("/career/skill-gap", { token })
      .then((data) => { if (active) { setGap(data); setLoadError(""); } })
      .catch((err) => {
        if (!active) return;
        if (err.status === 400) setChoosing(true); // the saved goal no longer exists: choose again
        else setLoadError(`Your skill-gap report could not be loaded. ${err.message}`);
      });
    return () => { active = false; };
  }, [token, user.targetRole, gapRoleId, reloadKey]);

  // The list of roles is only needed while choosing a goal.
  useEffect(() => {
    if (!choosing || roles) return;
    let active = true;
    apiRequest("/career/roles")
      .then((data) => { if (active) { setRoles(data.roles); setLoadError(""); } })
      .catch((err) => active && setLoadError(`Career roles could not be loaded. ${err.message}`));
    return () => { active = false; };
  }, [choosing, roles, reloadKey]);

  const retry = () => {
    setLoadError("");
    setReloadKey((k) => k + 1);
  };

  const analyze = () => lock(async () => {
    if (!selected) return setError("Choose one career role to continue.");
    setSaving(true);
    setError("");
    try {
      const saved = await apiRequest("/career/target-role", {
        method: "PUT", token, body: { roleId: selected },
      });
      setGap(await apiRequest("/career/skill-gap", { token }));
      updateUser(saved.user);
      setChoosing(false);
    } catch (err) {
      setError(err.errors?.roleId || err.message);
    } finally {
      setSaving(false);
    }
  });

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <LoadError message={loadError} onRetry={retry} />
      </main>
    );
  }
  if ((choosing && !roles) || (!choosing && !gap)) {
    return <p className="skeu-emboss p-8 text-center text-[#6b6476]" role="status">Loading your career goal...</p>;
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <header>
        <span className="skeu-badge skeu-badge-indigo inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold">
          <Target className="h-3.5 w-3.5" aria-hidden="true" /> Career &amp; Skill Gap
        </span>
        <h1 className="skeu-emboss mt-4 text-3xl font-extrabold tracking-tight text-[#2a2733]">
          {choosing ? "Choose your career goal" : "Your skill-gap report"}
        </h1>
        <p className="skeu-emboss mt-2 max-w-2xl text-[#5d5768]">
          SkillSync compares your saved skills with the requirements of your selected role and shows what to learn next.
        </p>
      </header>

      {error && <div className="mt-6"><Alert>{error}</Alert></div>}

      {!choosing && (
        <div className="skeu-well mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="skeu-emboss text-sm text-[#5d5768]">
            Career goal: <strong className="text-[#2a2733]">{gap.role.title}</strong>
          </p>
          <Button variant="secondary" size="sm" onClick={() => { setSelected(user.targetRole || ""); setChoosing(true); }}>
            <Pencil className="h-4 w-4" aria-hidden="true" /> Change goal
          </Button>
        </div>
      )}

      {choosing && (
        <section className="mt-8">
          <h2 className="skeu-emboss text-lg font-bold text-[#2a2733]">Select a target role</h2>
          {roles.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Career roles">
              {roles.map((role) => {
                const checked = selected === role.id;
                return (
                  <button key={role.id} type="button" role="radio" aria-checked={checked}
                    onClick={() => { setSelected(role.id); setError(""); }}
                    className={`skeu-card p-5 text-left transition ${checked ? "ring-2 ring-[#5246e6] ring-offset-2 ring-offset-[#e8e2d6]" : "hover:-translate-y-0.5"}`}>
                    <span className={`${checked ? "skeu-check-done" : "skeu-check"} grid h-7 w-7 place-items-center`}>
                      {checked && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
                    </span>
                    <h3 className="skeu-emboss mt-4 font-bold text-[#2a2733]">{role.title}</h3>
                    <p className="skeu-emboss mt-1.5 text-sm leading-relaxed text-[#6b6476]">{role.description}</p>
                    <p className="skeu-emboss mt-3 text-xs font-semibold text-[#4639d6]">{role.requiredSkills.length} required skills</p>
                  </button>
                );
              })}
            </div>
          ) : (
            <Alert variant="info">No career roles are available yet. Run the backend career-role seed command.</Alert>
          )}
          {/* sticky on phones, so the button is reachable without scrolling past every role */}
          <div className="sticky bottom-3 z-10 mt-5 flex flex-wrap gap-2 sm:static">
            <Button onClick={analyze} loading={saving} disabled={!selected || !roles.length} className="shadow-lg sm:shadow-none">
              {!saving && <Save className="h-4 w-4" aria-hidden="true" />}
              {saving ? "Analyzing..." : "Save goal & analyze skills"}
            </Button>
            {gap && (
              <Button variant="secondary" onClick={() => { setChoosing(false); setError(""); }}>Cancel</Button>
            )}
          </div>
        </section>
      )}

      {gap && !choosing && (
        <section className="mt-6" aria-live="polite">
          <div className="skeu-gloss rounded-2xl p-7 text-white">
            <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="skeu-engrave text-sm font-semibold text-indigo-100">Target role</p>
                <h3 className="skeu-engrave mt-1 text-2xl font-extrabold">{gap.role.title}</h3>
                <p className="skeu-engrave mt-1 text-sm text-indigo-100">
                  {gap.summary.done} of {gap.summary.total} required skills matched
                </p>
              </div>
              <div className="text-right">
                <p className="skeu-engrave text-sm font-semibold text-indigo-100">Career match</p>
                <p className="skeu-engrave text-4xl font-extrabold">{gap.summary.matchPercentage}%</p>
              </div>
            </div>
            <div className="skeu-track relative z-10 mt-5 h-3.5" role="progressbar"
              aria-label="Career skill match" aria-valuenow={gap.summary.matchPercentage} aria-valuemin={0} aria-valuemax={100}>
              <div className="skeu-fill h-3.5 transition-all" style={{ width: `${gap.summary.matchPercentage}%` }} />
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <div className="skeu-card p-6 lg:col-span-2">
              <h3 className="skeu-emboss font-bold text-[#2a2733]">Required skills</h3>
              <ul className="skeu-well mt-4 divide-y divide-black/5 px-4">
                {gap.skills.map((skill) => {
                  const status = statusStyle[skill.status];
                  const Icon = status.Icon;
                  return (
                    <li key={skill.name} className="flex items-center justify-between gap-3 py-3.5">
                      <div>
                        <p className="skeu-emboss font-semibold text-[#3b3646]">{skill.name}</p>
                        <p className="skeu-emboss text-xs capitalize text-[#8d8577]">{skill.level} level</p>
                      </div>
                      <span className={`skeu-badge ${status.badge} flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold`}>
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {status.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <aside className="skeu-card h-fit p-6">
              <h3 className="skeu-emboss font-bold text-[#2a2733]">Summary</h3>
              <dl className="mt-4 space-y-3">
                {[
                  ["Skills matched", gap.summary.done, "skeu-badge-green"],
                  ["In progress", gap.summary.inProgress, "skeu-badge-amber"],
                  ["Skills missing", gap.summary.missing, "skeu-badge-red"],
                ].map(([label, value, badge]) => (
                  <div key={label} className="skeu-well flex items-center justify-between p-3">
                    <dt className="skeu-emboss text-sm font-semibold text-[#5d5768]">{label}</dt>
                    <dd className={`skeu-badge ${badge} rounded-full px-2.5 py-0.5 text-sm font-extrabold`}>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="skeu-emboss mt-5 text-sm leading-relaxed text-[#6b6476]">
                {gap.summary.missing + gap.summary.inProgress > 0
                  ? "Your learning roadmap turns the skills you still need into weekly tasks."
                  : "You have every required skill for this role."}
              </p>
              {gap.summary.missing + gap.summary.inProgress > 0 && (
                <Button href="/roadmap" className="mt-4 w-full">
                  Open my learning roadmap <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </aside>
          </div>
        </section>
      )}
    </main>
  );
}

export default function SkillGapPage() {
  return <ProtectedRoute><SkillGapContent /></ProtectedRoute>;
}
