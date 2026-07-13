import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label, FieldError } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import SettingsBar from "@/components/layout/SettingsBar";

export default function ResetPasswordpage() {
  const [step, setStep] = useState("request");
  const [resetToken, setResetToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { forgotPassword, reset } = useAuth();
  const { t } = useLanguage();

  const requestSchema = useMemo(() => z.object({
    email: z.string().email({ message: t("validation.invalidEmail") }),
  }), [t]);

  const resetSchema = useMemo(() => z.object({
    token: z.string().min(1, { message: t("validation.resetTokenRequired") }),
    password: z.string().min(6, { message: t("validation.passwordMin") }),
    confirmPassword: z.string(),
  }).refine((data) => data.password === data.confirmPassword, {
    message: t("validation.passwordsMismatch"),
    path: ["confirmPassword"],
  }), [t]);

  const requestForm = useForm({ resolver: zodResolver(requestSchema), defaultValues: { email: "" } });
  const resetForm = useForm({ resolver: zodResolver(resetSchema), defaultValues: { token: "", password: "", confirmPassword: "" } });

  const onRequest = async (data) => {
    setError("");
    const result = await forgotPassword(data.email);
    if (result.error) { setError(t(result.error)); return; }
    setResetToken(result.token);
    resetForm.setValue("token", result.token);
    setMessage(t(result.message));
    setStep("reset");
  };

  const onReset = async (data) => {
    setError("");
    const result = await reset({ token: data.token, password: data.password });
    if (result.error) { setError(t(result.error)); return; }
    setMessage(t("auth.resetSuccess"));
    setStep("done");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-4">
      <div className="absolute right-4 top-4"><SettingsBar /></div>
      <div className="w-full max-w-md rounded-2xl border border-app bg-card-theme/95 p-6 shadow-sm sm:p-8">
        <h1 className="text-turquoise mb-2 text-2xl font-bold">{t("auth.resetPassword")}</h1>
        <p className="text-turquoise-muted mb-6 text-sm">
          {step === "request" ? t("auth.resetRequest") : t("auth.resetNew")}
        </p>
        {error && <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</div>}
        {message && (
          <div className="mb-4 rounded-lg border border-teal-300 bg-teal-50 px-4 py-3 text-sm text-teal-700 dark:border-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
            {message}
            {resetToken && step === "reset" && (
              <p className="text-turquoise-muted mt-2 break-all font-mono text-xs">{t("auth.token")}: {resetToken}</p>
            )}
          </div>
        )}
        {step === "request" && (
          <form onSubmit={requestForm.handleSubmit(onRequest)} className="space-y-4">
            <Controller name="email" control={requestForm.control} render={({ field, fieldState }) => (
              <div>
                <Label className="text-turquoise mb-1.5 block">{t("auth.email")}</Label>
                <Input {...field} type="email" placeholder={t("auth.placeholders.email")} className="border-app bg-card-theme text-turquoise" />
                <FieldError message={fieldState.error?.message} />
              </div>
            )} />
            <Button type="submit" className="w-full bg-teal-600 text-white hover:bg-teal-500">{t("auth.sendToken")}</Button>
          </form>
        )}
        {step === "reset" && (
          <form onSubmit={resetForm.handleSubmit(onReset)} className="space-y-4">
            <Controller name="token" control={resetForm.control} render={({ field, fieldState }) => (
              <div>
                <Label className="text-turquoise mb-1.5 block">{t("auth.resetToken")}</Label>
                <Input {...field} placeholder={t("auth.placeholders.pasteToken")} className="border-app bg-card-theme text-turquoise" />
                <FieldError message={fieldState.error?.message} />
              </div>
            )} />
            <Controller name="password" control={resetForm.control} render={({ field, fieldState }) => (
              <div>
                <Label className="text-turquoise mb-1.5 block">{t("auth.newPassword")}</Label>
                <Input {...field} type="password" placeholder={t("auth.placeholders.passwordMin")} className="border-app bg-card-theme text-turquoise" />
                <FieldError message={fieldState.error?.message} />
              </div>
            )} />
            <Controller name="confirmPassword" control={resetForm.control} render={({ field, fieldState }) => (
              <div>
                <Label className="text-turquoise mb-1.5 block">{t("auth.confirmPassword")}</Label>
                <Input {...field} type="password" className="border-app bg-card-theme text-turquoise" />
                <FieldError message={fieldState.error?.message} />
              </div>
            )} />
            <Button type="submit" className="w-full bg-teal-600 text-white hover:bg-teal-500">{t("auth.resetBtn")}</Button>
          </form>
        )}
        {step === "done" && (
          <Link to="/login"><Button className="w-full bg-teal-600 text-white hover:bg-teal-500">{t("auth.goLogin")}</Button></Link>
        )}
        <p className="text-turquoise-muted mt-6 text-center text-sm">
          <Link to="/login" className="text-teal-600 hover:underline dark:text-teal-400">{t("auth.backLogin")}</Link>
        </p>
      </div>
    </div>
  );
}
