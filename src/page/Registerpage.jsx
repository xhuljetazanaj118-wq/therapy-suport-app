import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label, FieldError } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { api } from "@/lib/api";
import SettingsBar from "@/components/layout/SettingsBar";

export default function Registerpage() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [therapists, setTherapists] = useState([]);
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadTherapists() {
      const result = await api.getTherapists();
      if (!result.error) setTherapists(result);
    }
    loadTherapists();
  }, []);

  const formSchema = useMemo(() => z.object({
    name: z.string().min(2, { message: t("validation.nameMin") }),
    email: z.string().email({ message: t("validation.invalidEmail") }),
    password: z.string().min(6, { message: t("validation.passwordMin") }),
    confirmPassword: z.string(),
    role: z.enum(["user"]),
    therapistId: therapists.length > 0
      ? z.string().min(1, { message: t("validation.therapistRequired") })
      : z.string().optional(),
  }).refine((data) => data.password === data.confirmPassword, {
    message: t("validation.passwordsMismatch"),
    path: ["confirmPassword"],
  }), [t, therapists.length]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", role: "user", therapistId: "" },
  });

  const onSubmit = async (data) => {
    setError("");
    const result = await register({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      therapistId: data.therapistId || null,
    });
    if (result.error) { setError(t(result.error)); return; }
    navigate("/check-in");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-4">
      <div className="absolute right-4 top-4"><SettingsBar /></div>
      <div className="w-full max-w-md rounded-2xl border border-app bg-card-theme/95 p-6 shadow-sm sm:p-8">
        <h1 className="text-turquoise mb-2 text-2xl font-bold">{t("auth.createAccount")}</h1>
        <p className="text-turquoise-muted mb-6 text-sm">{t("auth.registerPatientSubtitle")}</p>
        {error && <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</div>}
        {therapists.length === 0 ? (
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            {t("auth.noTherapistsAvailable")}
          </div>
        ) : null}
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Controller name="name" control={form.control} render={({ field, fieldState }) => (
            <div>
              <Label className="text-turquoise mb-1.5 block">{t("auth.fullName")}</Label>
              <Input {...field} placeholder={t("auth.placeholders.name")} className="border-app bg-card-theme text-turquoise" />
              <FieldError message={fieldState.error?.message} />
            </div>
          )} />
          <Controller name="email" control={form.control} render={({ field, fieldState }) => (
            <div>
              <Label className="text-turquoise mb-1.5 block">{t("auth.email")}</Label>
              <Input {...field} type="email" placeholder={t("auth.placeholders.email")} className="border-app bg-card-theme text-turquoise" />
              <FieldError message={fieldState.error?.message} />
            </div>
          )} />
          {therapists.length > 0 && (
            <Controller name="therapistId" control={form.control} render={({ field, fieldState }) => (
              <div>
                <Label className="text-turquoise mb-1.5 block">{t("auth.chooseTherapist")}</Label>
                <select
                  {...field}
                  className="border-app bg-card-theme text-turquoise w-full rounded-md border px-3 py-2 text-sm"
                >
                  <option value="">{t("auth.selectTherapist")}</option>
                  {therapists.map((therapist) => (
                    <option key={therapist.id} value={therapist.id}>
                      {therapist.name}
                    </option>
                  ))}
                </select>
                <FieldError message={fieldState.error?.message} />
              </div>
            )} />
          )}
          <Controller name="password" control={form.control} render={({ field, fieldState }) => (
            <div>
              <Label className="text-turquoise mb-1.5 block">{t("auth.password")}</Label>
              <div className="relative">
                <Input {...field} type={showPassword ? "text" : "password"} placeholder={t("auth.placeholders.passwordMin")}
                  className="border-app bg-card-theme pr-10 text-turquoise" />
                <Button type="button" variant="ghost" size="icon" className="text-turquoise-muted absolute right-0 top-0"
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>
              <FieldError message={fieldState.error?.message} />
            </div>
          )} />
          <Controller name="confirmPassword" control={form.control} render={({ field, fieldState }) => (
            <div>
              <Label className="text-turquoise mb-1.5 block">{t("auth.confirmPassword")}</Label>
              <Input {...field} type="password" placeholder={t("auth.placeholders.repeatPassword")} className="border-app bg-card-theme text-turquoise" />
              <FieldError message={fieldState.error?.message} />
            </div>
          )} />
          <Button
            type="submit"
            disabled={therapists.length === 0}
            className="w-full bg-teal-600 text-white hover:bg-teal-500 disabled:opacity-50"
          >
            {t("auth.register")}
          </Button>
        </form>
        <p className="text-turquoise-muted mt-4 text-center text-sm">
          <Link to="/register/therapist" className="text-teal-600 hover:underline dark:text-teal-400">{t("auth.registerAsTherapist")}</Link>
        </p>
        <p className="text-turquoise-muted mt-6 text-center text-sm">
          {t("auth.hasAccount")}{" "}
          <Link to="/login" className="text-teal-600 hover:underline dark:text-teal-400">{t("auth.login")}</Link>
        </p>
      </div>
    </div>
  );
}
