import { useState, useMemo } from "react";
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
import SettingsBar from "@/components/layout/SettingsBar";

export default function Loginpage() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const formSchema = useMemo(() => z.object({
    email: z.string().email({ message: t("validation.invalidEmail") }),
    password: z.string().min(6, { message: t("validation.passwordMin") }),
  }), [t]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data) => {
    setError("");
    const result = await login(data);
    if (result.error) {
      setError(t(result.error));
      return;
    }
    const session = result.user;
    if (session?.role === "therapist") {
      navigate("/dashboard");
    } else {
      navigate("/check-in");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-4">
      <div className="absolute right-4 top-4">
        <SettingsBar />
      </div>
      <div className="w-full max-w-md rounded-2xl border border-app bg-card-theme/95 p-6 shadow-sm sm:p-8">
        <h1 className="text-turquoise mb-2 text-2xl font-bold">{t("auth.welcomeBack")}</h1>
        <p className="text-turquoise-muted mb-6 text-sm">{t("auth.loginSubtitle")}</p>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <div>
                <Label htmlFor="email" className="text-turquoise mb-1.5 block">{t("auth.email")}</Label>
                <Input {...field} id="email" type="email" placeholder={t("auth.placeholders.email")}
                  className="border-app bg-card-theme text-turquoise" />
                <FieldError message={fieldState.error?.message} />
              </div>
            )}
          />
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <div>
                <Label htmlFor="password" className="text-turquoise mb-1.5 block">{t("auth.password")}</Label>
                <div className="relative">
                  <Input {...field} id="password" type={showPassword ? "text" : "password"}
                    placeholder={t("auth.placeholders.password")}
                    className="border-app bg-card-theme pr-10 text-turquoise" />
                  <Button type="button" variant="ghost" size="icon"
                    className="text-turquoise-muted absolute right-0 top-0"
                    onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                </div>
                <FieldError message={fieldState.error?.message} />
              </div>
            )}
          />
          <div className="text-right">
            <Link to="/reset-password" className="text-sm text-teal-600 hover:underline dark:text-teal-400">
              {t("auth.forgotPassword")}
            </Link>
          </div>
          <Button type="submit" className="w-full bg-teal-600 text-white hover:bg-teal-500">
            {t("auth.login")}
          </Button>
        </form>
        <p className="text-turquoise-muted mt-6 text-center text-sm">
          {t("auth.noAccount")}{" "}
          <Link to="/register" className="text-teal-600 hover:underline dark:text-teal-400">{t("auth.register")}</Link>
        </p>
      </div>
    </div>
  );
}
