import { useState } from "react";
import { Search, Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/storage";

function renderMarkdown(text) {
  return text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/^- (.+)$/gm, "• $1").replace(/\n/g, "<br />");
}

export default function Journalpage() {
  const { journals, addJournal, updateJournal, deleteJournal } = useAppData();
  const { t, lang } = useLanguage();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("");

  const resetForm = () => { setTitle(""); setContent(""); setMood(""); setEditingId(null); setShowForm(false); };
  const startEdit = (entry) => { setEditingId(entry.id); setTitle(entry.title); setContent(entry.content); setMood(entry.mood?.toString() || ""); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const data = { title: title.trim(), content: content.trim(), mood: mood ? Number(mood) : null };
    if (editingId) await updateJournal(editingId, data);
    else await addJournal(data);
    resetForm();
  };

  const filtered = journals.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase()) || j.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-turquoise text-2xl font-bold">{t("journal.title")}</h1>
          <p className="text-turquoise-muted">{t("journal.subtitle")}</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="bg-teal-600 text-white hover:bg-teal-500">
          <Plus className="size-4" />{t("journal.newEntry")}
        </Button>
      </div>
      <div className="relative">
        <Search className="text-turquoise-muted absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("journal.search")}
          className="border-app bg-card-theme pl-10 text-turquoise" />
      </div>
      {showForm && (
        <Card className="border-app bg-card-theme/95 text-turquoise shadow-sm">
          <CardHeader><CardTitle>{editingId ? t("journal.editEntry") : t("journal.newEntry")}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("journal.entryTitle")}
                className="border-app bg-card-theme text-turquoise" />
              <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder={t("journal.contentPlaceholder")}
                className="min-h-32 border-app bg-card-theme text-turquoise" />
              <div className="flex items-center gap-3">
                <label className="text-turquoise-muted text-sm">{t("journal.attachMood")}</label>
                <Input type="number" min={1} max={10} value={mood} onChange={(e) => setMood(e.target.value)}
                  placeholder={t("mood.optional")} className="w-20 border-app bg-card-theme text-turquoise" />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-teal-600 text-white hover:bg-teal-500">
                  <Check className="size-4" />{editingId ? t("journal.update") : t("journal.save")}
                </Button>
                <Button type="button" variant="ghost" onClick={resetForm}><X className="size-4" />{t("journal.cancel")}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      {filtered.length === 0 ? (
        <p className="text-turquoise-muted text-center text-sm">{search ? t("journal.noSearch") : t("journal.noEntries")}</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry) => (
            <Card key={entry.id} className="border-app bg-card-theme/80 text-turquoise shadow-sm">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold">{entry.title}</h3>
                    <p className="text-turquoise-muted mt-1 text-xs">
                      {formatDate(entry.updatedAt, lang)}
                      {entry.mood && <Badge className="ml-2">{t("journal.moodLabel")}: {entry.mood}/10</Badge>}
                    </p>
                    <div className="mt-3 text-sm text-turquoise-muted" dangerouslySetInnerHTML={{ __html: renderMarkdown(entry.content) }} />
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="icon" onClick={() => startEdit(entry)} className="text-turquoise-muted"><Pencil className="size-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteJournal(entry.id)} className="text-red-500"><Trash2 className="size-4" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
