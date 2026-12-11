"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { actions, STARTING_WALLET } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Field, inputCls, Modal } from "./modal";
import { LogoMark } from "./logo";

export type AuthMode = "login" | "signup";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function nameFromEmail(email: string) {
  const local = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return local.replace(/\b\w/g, (c) => c.toUpperCase()) || "Investor";
}

export function AuthDialog({
  initialMode,
  initialEmail,
  onClose,
  onDone,
}: {
  initialMode: AuthMode;
  initialEmail?: string;
  onClose: () => void;
  onDone: (name: string) => void;
}) {
  const { t, money } = useLang();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail ?? "");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isLogin = mode === "login";
  const loginLabel = t("Log in", "เข้าสู่ระบบ");
  const signupLabel = t("Create demo account", "สร้างบัญชีทดลอง");

  const clearError = (field: string) => {
    setErrors((previous) => previous[field] ? { ...previous, [field]: "" } : previous);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const mail = email.trim().toLowerCase();
    const issues: Record<string, string> = {};
    if (!isLogin && name.trim().length < 2) issues.name = t("Enter your name.", "กรุณากรอกชื่อของคุณ");
    if (!EMAIL.test(mail)) issues.email = t("Enter a valid email address.", "กรุณากรอกอีเมลให้ถูกต้อง");
    if (password.length < 6) issues.password = t("Enter at least 6 characters.", "กรุณากรอกอย่างน้อย 6 ตัวอักษร");
    if (!isLogin && !agree) issues.agree = t("Accept the terms to continue.", "กรุณายอมรับเงื่อนไขเพื่อดำเนินการต่อ");
    setErrors(issues);

    const firstIssue = Object.keys(issues)[0];
    if (firstIssue) {
      const field = event.currentTarget.elements.namedItem(firstIssue);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    const user = actions.signIn({ name: isLogin ? nameFromEmail(mail) : name.trim(), email: mail });
    onDone(user.name);
  };

  return (
    <Modal
      open
      onClose={onClose}
      label={isLogin ? loginLabel : signupLabel}
      className="max-sm:max-h-[85svh] max-sm:motion-safe:animate-[auth-sheet-in_.22s_ease-out]"
    >
      <LogoMark className="size-4.5" />
      <h2 className="mt-4 pr-8 text-[24px] font-medium tracking-[-0.03em]">
        {isLogin ? t("Welcome back", "ยินดีต้อนรับกลับ") : signupLabel}
      </h2>
      <p className="mt-1.5 text-[13px] text-muted">
        {isLogin
          ? t(
              `Use the same email on this browser to return to your portfolio. A new email opens a fresh demo account with ${money(STARTING_WALLET)}.`,
              `ใช้อีเมลเดิมในเบราว์เซอร์นี้เพื่อกลับไปยังพอร์ตของคุณ อีเมลใหม่จะได้บัญชีทดลองใหม่พร้อมเงิน ${money(STARTING_WALLET)}`,
            )
          : t(`Start with ${money(STARTING_WALLET)} in simulated funds.`, `เริ่มต้นด้วยเงินทดลอง ${money(STARTING_WALLET)}`)}
      </p>

      <div className="mt-5 grid grid-cols-2 rounded-full bg-canvas p-1 text-[13px] font-medium">
        {(["login", "signup"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            onClick={() => {
              setMode(option);
              setErrors({});
            }}
            className={cn("min-h-10 rounded-full px-2 transition-colors", mode === option ? "bg-white shadow-sm" : "text-muted hover:text-ink")}
          >
            {option === "login" ? loginLabel : t("Sign up", "สมัครบัญชี")}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="mt-5 space-y-3.5">
        {!isLogin && (
          <Field label={t("Full name", "ชื่อและนามสกุล")} error={errors.name}>
            <input
              name="name"
              required
              className={inputCls}
              value={name}
              onChange={(event) => {
                const value = event.target.value;
                setName(value);
                if (value.trim().length >= 2) clearError("name");
              }}
              autoComplete="name"
            />
          </Field>
        )}
        <Field label={t("Email", "อีเมล")} error={errors.email}>
          <input
            name="email"
            required
            className={inputCls}
            type="email"
            value={email}
            onChange={(event) => {
              const value = event.target.value;
              setEmail(value);
              if (EMAIL.test(value.trim())) clearError("email");
            }}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </Field>
        <Field label={t("Demo password", "รหัสผ่านทดลอง")} error={errors.password}>
          <input
            name="password"
            required
            minLength={6}
            className={inputCls}
            type="password"
            value={password}
            onChange={(event) => {
              const value = event.target.value;
              setPassword(value);
              if (value.length >= 6) clearError("password");
            }}
            placeholder={t("Any 6 characters", "ตัวอักษรใดก็ได้ 6 ตัวขึ้นไป")}
            autoComplete="off"
          />
        </Field>
        {!isLogin && (
          <div className="flex items-start gap-2 text-[12px] text-muted">
            <input
              id="demo-terms"
              name="agree"
              type="checkbox"
              required
              checked={agree}
              onChange={(event) => {
                setAgree(event.target.checked);
                if (event.target.checked) clearError("agree");
              }}
              aria-invalid={!!errors.agree}
              aria-describedby={errors.agree ? "demo-terms-error" : undefined}
              className="mt-0.5 size-4 shrink-0 accent-ink"
            />
            <div>
              <label htmlFor="demo-terms">{t("I agree to the terms of service and understand the investment risks.", "ฉันยอมรับข้อกำหนดการใช้งานและเข้าใจความเสี่ยงในการลงทุน")}</label>
              {" "}<Link href="/legal/terms" target="_blank" className="font-medium text-ink underline underline-offset-2">{t("Read terms", "อ่านข้อกำหนด")}</Link>
              {errors.agree && <span id="demo-terms-error" className="mt-0.5 block text-accent">{errors.agree}</span>}
            </div>
          </div>
        )}
        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 text-[14px] font-medium text-white transition-colors hover:bg-black">
          {isLogin ? loginLabel : signupLabel} <ArrowRight className="size-4" />
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-[11px] text-muted">
        <span className="h-px flex-1 bg-line" /> {t("or", "หรือ")} <span className="h-px flex-1 bg-line" />
      </div>
      <button
        type="button"
        onClick={() => {
          actions.signInDemo();
          onDone("Demo Investor");
        }}
        className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-[13px] font-medium ring-1 ring-line transition-colors hover:bg-canvas"
      >
        <Sparkles className="size-4 text-accent" /> {t("Use a sample account", "ใช้บัญชีตัวอย่าง")}
      </button>
      <p className="mt-3 text-center text-[12px] text-muted">
        {t("This demo uses simulated funds. Use a sample password.", "เดโมนี้ใช้เงินจำลอง กรุณาใช้รหัสผ่านตัวอย่าง")}
      </p>
    </Modal>
  );
}
