"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { LocaleSwitch } from "@/components/i18n/LocaleSwitch";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/AuthProvider";
import { formatMessage } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { withLocale } from "@/i18n/paths";
import styles from "./LoginForm.module.css";

interface FormErrors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const { locale, dictionary } = useI18n();
  const copy = dictionary.login;
  const name = dictionary.company.name;
  const titleAfter = formatMessage(copy.titleAfter, { name });

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = () => {
    const nextErrors: FormErrors = {};

    if (!formData.email) {
      nextErrors.email = copy.emailRequired;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      nextErrors.email = copy.emailInvalid;
    }

    if (!formData.password) {
      nextErrors.password = copy.passwordRequired;
    } else if (formData.password.length < 6) {
      nextErrors.password = copy.passwordShort;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const result = await login(formData.email, formData.password);

      if (result.success) {
        toast.success(copy.success, { title: copy.successTitle });
        router.replace(withLocale(locale, "/home"));
      } else {
        toast.error(result.error || copy.failure, { title: copy.failureTitle });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : copy.failure;
      toast.error(message, { title: copy.failureTitle });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <span className={styles.grain} aria-hidden="true" />
      <span className={styles.particles} aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className={styles.particle} />
        ))}
      </span>

      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.logoBox} aria-hidden="true">
            <Logo />
          </span>
          <span>{name}</span>
        </div>

        <div className={styles.topActions}>
          <LocaleSwitch />
        <Link href={withLocale(locale, "/")} className={styles.backLink}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 18L15 12L9 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {dictionary.common.backHome}
        </Link>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.copy}>
          <h1 className={styles.title}>
            {copy.titleBefore && <>{copy.titleBefore} </>}
            <span className={styles.titleAccent}>{copy.titleAccent}</span>
            {titleAfter && <> {titleAfter}</>}
          </h1>
          <p className={styles.lead}>{copy.lead}</p>

          <ul className={styles.points}>
            <li>
              <span className={styles.pointIcon}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 6L9 17l-5-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              {copy.points[0]}
            </li>
            <li>
              <span className={styles.pointIcon}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 6L9 17l-5-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              {copy.points[1]}
            </li>
            <li>
              <span className={styles.pointIcon}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 6L9 17l-5-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              {copy.points[2]}
            </li>
          </ul>
        </section>

        <section className={styles.card}>
          <div className={styles.head}>
            <span className={styles.headIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                width="24"
                height="24"
                aria-hidden="true"
              >
                <path
                  d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 12l2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <h2>{copy.heading}</h2>
            <p>{copy.subheading}</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="email">{copy.email}</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon} aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M22 6l-10 7L2 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  dir="ltr"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder={copy.emailPlaceholder}
                  className={errors.email ? styles.invalid : undefined}
                />
              </div>
              {errors.email && <p className={styles.error}>{errors.email}</p>}
            </div>

            <div className={styles.field}>
              <label htmlFor="password">{copy.password}</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon} aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <rect
                      x="4"
                      y="10"
                      width="16"
                      height="11"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M8 10V7a4 4 0 118 0v3"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  dir="ltr"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder={copy.passwordPlaceholder}
                  className={errors.password ? styles.invalid : undefined}
                />
                <button
                  type="button"
                  className={styles.reveal}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? copy.hidePassword : copy.showPassword}
                >
                  <EyeIcon hidden={showPassword} />
                </button>
              </div>
              {errors.password && (
                <p className={styles.error}>{errors.password}</p>
              )}
            </div>

            <button type="submit" className={styles.submit} disabled={isLoading}>
              {isLoading ? (
                <span className={styles.buttonLoading}>
                  <span className={styles.buttonSpinner} aria-hidden="true" />
                  {copy.submitting}
                </span>
              ) : (
                <>
                  <span>{copy.submit}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M15 18L9 12L15 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>
          </form>

          <p className={styles.hint}>
            {copy.sample}:{" "}
            <code dir="ltr">admin@githubco.local</code>
            {" / "}
            <code dir="ltr">Github@1404</code>
          </p>

          <p className={styles.footer}>
            {formatMessage(dictionary.common.copyright, { name })}
          </p>

          <span className={styles.blob} aria-hidden="true" />
        </section>
      </main>
    </div>
  );
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  if (hidden) {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}
