"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/spinner";
import { FLOORS } from "@/features/floors/floors";
import { localizeFloor } from "@/features/floors/localize";
import { useCreateUser, useGetUsers, useUpdateUser } from "@/api/users";
import type { ManagedUser } from "@/api/users/usersTypes";
import type { UserRole } from "@/api/auth/authTypes";
import { apiErrorMessage } from "@/utils/api";
import { numberLocale } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import styles from "./UsersManager.module.css";

interface FormState {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  floorSlugs: string[];
}

type RoleFilter = "all" | UserRole;

const emptyForm: FormState = {
  name: "",
  email: "",
  password: "",
  role: "User",
  floorSlugs: ["floor1"],
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase() || "?";
}

export function UsersManager() {
  const { locale, dictionary } = useI18n();
  const copy = dictionary.users;
  const usersQuery = useGetUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [showPassword, setShowPassword] = useState(false);

  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);
  const busy = createUser.isPending || updateUser.isPending;
  const formOpen = creating || Boolean(editing);
  const lockMainAdmin = Boolean(editing?.isMainAdmin);

  const floorOptions = useMemo(
    () =>
      FLOORS.map((floor) => ({
        slug: floor.slug,
        title: localizeFloor(floor, dictionary).title,
      })),
    [dictionary],
  );

  const stats = useMemo(() => {
    const admins = users.filter((user) => user.role === "Admin" || user.isMainAdmin).length;
    return {
      total: users.length,
      admins,
      staff: users.length - admins,
    };
  }, [users]);

  const visibleUsers = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return users.filter((user) => {
      const role = user.role === "Admin" || user.isMainAdmin ? "Admin" : "User";
      if (roleFilter !== "all" && role !== roleFilter) return false;
      if (!needle) return true;
      return (
        user.name.toLowerCase().includes(needle) ||
        user.email.toLowerCase().includes(needle)
      );
    });
  }, [query, roleFilter, users]);

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setForm(emptyForm);
    setErrors({});
    setShowPassword(false);
  };

  const openEdit = (user: ManagedUser) => {
    setCreating(false);
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      floorSlugs: user.role === "Admin" ? FLOORS.map((floor) => floor.slug) : [...user.floorSlugs],
    });
    setErrors({});
    setShowPassword(false);
  };

  const closeForm = () => {
    setCreating(false);
    setEditing(null);
    setErrors({});
  };

  const setRole = (role: UserRole) => {
    if (lockMainAdmin) return;
    setForm((prev) => ({
      ...prev,
      role,
      floorSlugs: role === "Admin" ? FLOORS.map((floor) => floor.slug) : prev.floorSlugs,
    }));
  };

  const toggleFloor = (slug: string) => {
    if (form.role === "Admin" || lockMainAdmin) return;
    setForm((prev) => ({
      ...prev,
      floorSlugs: prev.floorSlugs.includes(slug)
        ? prev.floorSlugs.filter((item) => item !== slug)
        : [...prev.floorSlugs, slug],
    }));
  };

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = copy.nameRequired;
    if (!form.email.trim()) next.email = copy.emailRequired;
    else if (!/\S+@\S+\.\S+/.test(form.email)) next.email = copy.emailInvalid;
    if (creating && !form.password) next.password = copy.passwordRequired;
    if (form.password && form.password.length < 6) next.password = copy.passwordShort;
    if (form.role === "User" && form.floorSlugs.length === 0) next.floorSlugs = copy.floorRequired;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      floorSlugs: form.role === "Admin" ? FLOORS.map((floor) => floor.slug) : form.floorSlugs,
    };

    try {
      if (editing) {
        await updateUser.mutateAsync({
          input: {
            ...payload,
            ...(form.password ? { password: form.password } : {}),
          },
          params: { routeParams: { id: editing.id } },
        });
        toast.success(copy.updated);
      } else {
        await createUser.mutateAsync({
          input: { ...payload, password: form.password },
        });
        toast.success(copy.created);
      }
      closeForm();
    } catch (error) {
      toast.error(apiErrorMessage(error, copy.saveFailed));
    }
  };

  const floorTitle = (slug: string) =>
    floorOptions.find((floor) => floor.slug === slug)?.title ?? slug;

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.kicker}>{copy.kicker}</p>
          <h1>{copy.title}</h1>
          <p className={styles.lead}>{copy.lead}</p>
        </div>
        <button type="button" className={styles.primary} onClick={openCreate}>
          <PlusIcon />
          {copy.add}
        </button>
      </section>

      <section className={styles.stats}>
        <article className={styles.stat}>
          <span>{copy.statTotal}</span>
          <strong>{stats.total.toLocaleString(numberLocale(locale))}</strong>
        </article>
        <article className={styles.stat}>
          <span>{copy.statAdmins}</span>
          <strong>{stats.admins.toLocaleString(numberLocale(locale))}</strong>
        </article>
        <article className={styles.stat}>
          <span>{copy.statUsers}</span>
          <strong>{stats.staff.toLocaleString(numberLocale(locale))}</strong>
        </article>
      </section>

      <section className={styles.toolbar}>
        <label className={styles.search}>
          <SearchIcon />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
          />
        </label>
        <div className={styles.filters} role="tablist" aria-label={copy.role}>
          {(["all", "Admin", "User"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={roleFilter === value}
              className={`${styles.filter} ${roleFilter === value ? styles.filterActive : ""}`}
              onClick={() => setRoleFilter(value)}
            >
              {value === "all" ? copy.filterAll : value === "Admin" ? copy.roleAdmin : copy.roleUser}
            </button>
          ))}
        </div>
      </section>

      {usersQuery.isLoading ? (
        <Spinner label={dictionary.common.loading} />
      ) : visibleUsers.length === 0 ? (
        <p className={styles.empty}>{copy.empty}</p>
      ) : (
        <section className={styles.grid}>
          {visibleUsers.map((user) => {
            const admin = user.role === "Admin" || user.isMainAdmin;
            const floors = admin ? FLOORS.map((floor) => floor.slug) : user.floorSlugs;
            return (
              <article key={user.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={`${styles.avatar} ${admin ? styles.avatarAdmin : ""}`}>
                    {initials(user.name)}
                  </span>
                  <div className={styles.cardIdentity}>
                    <div className={styles.nameRow}>
                      <h3>{user.name}</h3>
                      {user.isMainAdmin && <span className={styles.badge}>{copy.mainAdmin}</span>}
                    </div>
                    <p dir="ltr">{user.email}</p>
                  </div>
                  <button type="button" className={styles.edit} onClick={() => openEdit(user)}>
                    {copy.edit}
                  </button>
                </div>

                <div className={styles.meta}>
                  <span className={`${styles.role} ${admin ? styles.roleAdmin : styles.roleUser}`}>
                    {admin ? copy.roleAdmin : copy.roleUser}
                  </span>
                  <div className={styles.chips}>
                    {admin ? (
                      <span className={styles.chip}>{copy.allFloors}</span>
                    ) : (
                      floors.map((slug) => (
                        <span key={slug} className={styles.chip}>
                          {floorTitle(slug)}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {formOpen && (
        <div className={styles.overlay} onClick={closeForm}>
          <form
            className={styles.dialog}
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <div className={styles.dialogHead}>
              <div>
                <p className={styles.kicker}>{copy.kicker}</p>
                <h3>{editing ? copy.editTitle : copy.addTitle}</h3>
              </div>
              <button
                type="button"
                className={styles.close}
                onClick={closeForm}
                aria-label={dictionary.common.close}
              >
                ×
              </button>
            </div>

            {lockMainAdmin && <p className={styles.note}>{copy.mainAdminNote}</p>}

            <label className={styles.field}>
              <span>{copy.name}</span>
              <input
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              />
              {errors.name && <em>{errors.name}</em>}
            </label>

            <label className={styles.field}>
              <span>{copy.email}</span>
              <input
                dir="ltr"
                type="email"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              />
              {errors.email && <em>{errors.email}</em>}
            </label>

            <label className={styles.field}>
              <span>{editing ? copy.passwordOptional : copy.password}</span>
              <div className={styles.passwordWrap}>
                <input
                  dir="ltr"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                />
                <button
                  type="button"
                  className={styles.reveal}
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? dictionary.login.hidePassword : dictionary.login.showPassword}
                >
                  {showPassword ? dictionary.login.hidePassword : dictionary.login.showPassword}
                </button>
              </div>
              {errors.password && <em>{errors.password}</em>}
            </label>

            <div className={styles.field}>
              <span>{copy.role}</span>
              <div className={styles.roleChoices}>
                <button
                  type="button"
                  className={`${styles.roleChoice} ${form.role === "Admin" ? styles.roleChoiceActive : ""}`}
                  disabled={lockMainAdmin}
                  onClick={() => setRole("Admin")}
                >
                  <strong>{copy.roleAdmin}</strong>
                  <small>{copy.roleAdminHint}</small>
                </button>
                <button
                  type="button"
                  className={`${styles.roleChoice} ${form.role === "User" ? styles.roleChoiceActive : ""}`}
                  disabled={lockMainAdmin}
                  onClick={() => setRole("User")}
                >
                  <strong>{copy.roleUser}</strong>
                  <small>{copy.roleUserHint}</small>
                </button>
              </div>
            </div>

            <fieldset className={styles.floors} disabled={form.role === "Admin" || lockMainAdmin}>
              <legend>{copy.floors}</legend>
              <div className={styles.floorChoices}>
                {floorOptions.map((floor) => {
                  const checked = form.role === "Admin" || form.floorSlugs.includes(floor.slug);
                  return (
                    <label
                      key={floor.slug}
                      className={`${styles.floorChoice} ${checked ? styles.floorChoiceActive : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFloor(floor.slug)}
                      />
                      <span>{floor.title}</span>
                    </label>
                  );
                })}
              </div>
              {errors.floorSlugs && <em>{errors.floorSlugs}</em>}
            </fieldset>

            <div className={styles.dialogActions}>
              <button type="button" className={styles.ghost} onClick={closeForm}>
                {copy.cancel}
              </button>
              <button type="submit" className={styles.primary} disabled={busy}>
                {busy ? copy.saving : copy.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
