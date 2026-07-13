import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { UserPlus } from "lucide-react";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label, FieldError } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

export default function PatientRegisterpage() {
  const [error, setError] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const { registerPatient } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const formSchema = useMemo(() => z.object({
    name: z.string().min(2, { message: t("validation.nameMin") }),
    email: z.string().email({ message: t("validation.invalidEmail") }),
  }), [t]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "" },
  });

  const onSubmit = async (data) => {
    setError("");
    setTempPassword("");
    const result = await registerPatient({
      name: data.name,
      email: data.email,
    });
    if (result.error) {
      setError(t(result.error));
      return;
    }
    setTempPassword(result.tempPassword || "");
    form.reset();
    setTimeout(() => navigate("/dashboard"), 4000);
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-turquoise flex items-center gap-2 text-2xl font-bold">
          <UserPlus className="size-7 text-teal-600 dark:text-teal-400" />
          {t("patientRegister.title")}
        </h1>
        <p className="text-turquoise-muted mt-1">{t("patientRegister.subtitle")}</p>
      </div>

      <div className="rounded-2xl border border-app bg-card-theme/95 p-6 shadow-sm">
        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}
        {tempPassword && (
          <div className="mb-4 space-y-2 rounded-lg border border-teal-500/30 bg-teal-500/10 px-4 py-3 text-sm text-teal-700 dark:text-teal-300">
            <p>{t("patientRegister.success")}</p>
            <p>
              {t("patientRegister.tempPassword")}:{" "}
              <strong className="font-mono">{tempPassword}</strong>
            </p>
            <p className="text-xs opacity-80">{t("patientRegister.tempPasswordHint")}</p>
          </div>
        )}

        {!tempPassword && (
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
            <Button type="submit" className="w-full bg-teal-600 text-white hover:bg-teal-500">
              {t("patientRegister.submit")}
            </Button>
          </form>
        )}

        <p className="text-turquoise-muted mt-4 text-center text-sm">
          <Link to="/dashboard" className="text-teal-600 hover:underline dark:text-teal-400">
            {t("patientRegister.back")}
          </Link>
        </p>
      </div>
    </div>
  );
}
