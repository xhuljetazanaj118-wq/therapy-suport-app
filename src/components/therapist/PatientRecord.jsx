import { useState, useEffect } from "react";
import { ClipboardList, Plus } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PatientRecord({ patientId, patientName }) {
  const { t, lang } = useLanguage();
  const [records, setRecords] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split("T")[0]);
  const [condition, setCondition] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const loadRecords = async () => {
    if (!patientId) return;
    setLoading(true);
    const result = await api.getPatientRecords(patientId);
    if (!result.error) setRecords(result);
    setLoading(false);
  };

  useEffect(() => {
    loadRecords();
    setShowForm(false);
    setCondition("");
    setNotes("");
    setSessionDate(new Date().toISOString().split("T")[0]);
  }, [patientId]);

  if (!patientId) {
    return (
      <p className="text-turquoise-muted p-6 text-center text-sm">
        {t("therapist.selectPatientRecord")}
      </p>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!condition.trim()) return;

    const result = await api.addPatientRecord(patientId, {
      sessionDate,
      condition,
      notes,
    });

    if (!result.error) {
      await loadRecords();
      setCondition("");
      setNotes("");
      setSessionDate(new Date().toISOString().split("T")[0]);
      setShowForm(false);
    }
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-turquoise text-lg font-semibold">
            {t("therapist.patientRecord")}: {patientName}
          </h2>
          <p className="text-turquoise-muted text-sm">{t("therapist.recordSubtitle")}</p>
        </div>
        <Button
          type="button"
          size="sm"
          className="bg-teal-600 text-white hover:bg-teal-500 shrink-0"
          onClick={() => setShowForm((open) => !open)}
        >
          <Plus className="size-4" />
          {t("therapist.addRecord")}
        </Button>
      </div>

      {showForm && (
        <Card className="border-app bg-card-theme/80 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("therapist.newSessionRecord")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-turquoise mb-1.5 block">{t("therapist.sessionDate")}</Label>
                <Input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="border-app bg-card-theme text-turquoise"
                  required
                />
              </div>
              <div>
                <Label className="text-turquoise mb-1.5 block">{t("therapist.conditionAfterSession")}</Label>
                <Textarea
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  placeholder={t("therapist.conditionPlaceholder")}
                  className="border-app bg-card-theme text-turquoise min-h-24"
                  required
                />
              </div>
              <div>
                <Label className="text-turquoise mb-1.5 block">{t("therapist.additionalNotes")}</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("therapist.notesPlaceholder")}
                  className="border-app bg-card-theme text-turquoise min-h-20"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-teal-600 text-white hover:bg-teal-500">
                  {t("therapist.saveRecord")}
                </Button>
                <Button type="button" variant="outline" className="border-app" onClick={() => setShowForm(false)}>
                  {t("therapist.cancel")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <p className="text-turquoise-muted text-center text-sm">{t("common.loading")}</p>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-app bg-card-theme p-6 text-center">
          <ClipboardList className="text-turquoise-muted mx-auto mb-3 size-10" />
          <p className="text-turquoise-muted text-sm">{t("therapist.noRecordsYet")}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {records.map((record) => (
            <li key={record.id} className="rounded-xl border border-app bg-card-theme p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-turquoise font-semibold">
                  {t("therapist.sessionOn", { date: formatDate(record.sessionDate, lang) })}
                </p>
                <p className="text-turquoise-muted text-xs">
                  {formatDate(record.createdAt.split("T")[0], lang)}
                </p>
              </div>
              <p className="text-turquoise mt-3 text-sm whitespace-pre-wrap">{record.condition}</p>
              {record.notes && (
                <p className="text-turquoise-muted mt-2 text-sm whitespace-pre-wrap italic">
                  {record.notes}
                </p>
              )}
              <p className="text-turquoise-muted mt-3 text-xs">
                {t("therapist.recordedBy", { name: record.therapistName })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
