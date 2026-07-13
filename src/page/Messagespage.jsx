import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Send, User, Activity, ClipboardList } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useMessages } from "@/context/MessagesContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatDateTime } from "@/lib/storage";
import { api } from "@/lib/api";
import PatientOverview from "@/components/therapist/PatientOverview";
import PatientRecord from "@/components/therapist/PatientRecord";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function MessageBubble({ message, isMine, lang }) {
  return (
    <div className={cn("flex", isMine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
          isMine
            ? "bg-teal-600 text-white"
            : "border border-app bg-card-theme text-turquoise"
        )}
      >
        {!isMine && (
          <p className="mb-1 text-xs font-semibold text-teal-600 dark:text-teal-400">
            {message.senderName}
          </p>
        )}
        <p className="whitespace-pre-wrap">{message.body}</p>
        <p className={cn("mt-1 text-[10px]", isMine ? "text-teal-100" : "text-turquoise-muted")}>
          {formatDateTime(message.createdAt, lang)}
        </p>
      </div>
    </div>
  );
}

function ChatPanel({ conversation, user, onSend, lang, t, therapistName, canSend = true }) {
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await onSend(text, conversation);
    setText("");
  };

  if (!conversation) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
        <MessageSquare className="text-turquoise-muted mb-3 size-12" />
        <p className="text-turquoise-muted text-sm">{t("messages.selectPatient")}</p>
      </div>
    );
  }

  const messages = conversation.messages || [];
  const isEmptyUserChat = user.role === "user" && messages.length === 0;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-app px-4 py-3">
        <h2 className="text-turquoise font-semibold">
          {user.role === "therapist" ? conversation.patientName : therapistName || t("messages.yourTherapist")}
        </h2>
        <p className="text-turquoise-muted text-xs">
          {messages.length > 0
            ? t("messages.messageCount", { count: messages.length })
            : t("messages.noMessagesYet")}
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 min-h-[12rem] max-h-[45dvh] md:max-h-[26rem]">
        {messages.length === 0 ? (
          <p className="text-turquoise-muted text-center text-sm">
            {isEmptyUserChat ? t("messages.startConversation") : t("messages.selectPatient")}
          </p>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isMine={msg.senderId === user.id}
              lang={lang}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {canSend ? (
        <form onSubmit={handleSubmit} className="border-t border-app p-4">
          <div className="flex gap-2">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("messages.placeholder")}
              className="border-app bg-card-theme text-turquoise min-h-20 flex-1 resize-none"
            />
            <Button type="submit" className="bg-teal-600 text-white hover:bg-teal-500 self-end">
              <Send className="size-4" />
            </Button>
          </div>
        </form>
      ) : (
        <div className="border-t border-app p-4">
          <p className="text-turquoise-muted text-center text-sm">{t("messages.noTherapistAssigned")}</p>
        </div>
      )}
    </div>
  );
}

export default function Messagespage() {
  const { user } = useAuth();
  const { conversations, myConversation, myTherapist, patientProfile, sendMessage } = useMessages();
  const { t, lang } = useLanguage();
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [therapistTab, setTherapistTab] = useState("overview");

  const isTherapist = user?.role === "therapist";

  const [therapistPatients, setTherapistPatients] = useState([]);

  useEffect(() => {
    async function loadPatients() {
      if (!isTherapist) return;
      const result = await api.getMyPatients();
      if (!result.error) setTherapistPatients(result);
    }
    loadPatients();
  }, [isTherapist, user?.id]);

  const hasTherapist = Boolean(patientProfile?.therapistId);

  const userConversation =
    myConversation ||
    (user?.role === "user"
      ? { id: "new", patientId: user.id, patientName: user.name, messages: [] }
      : null);

  const activeConversation = isTherapist
    ? conversations.find((c) => c.patientId === selectedPatientId) || (
        selectedPatientId
          ? {
              id: "pending",
              patientId: selectedPatientId,
              patientName: therapistPatients.find((p) => p.id === selectedPatientId)?.name || "",
              messages: [],
            }
          : null
      )
    : userConversation;

  const selectedPatientName =
    activeConversation?.patientName ||
    therapistPatients.find((p) => p.id === selectedPatientId)?.name;

  useEffect(() => {
    if (isTherapist && therapistPatients.length > 0 && !selectedPatientId) {
      setSelectedPatientId(therapistPatients[0].id);
    }
  }, [isTherapist, therapistPatients, selectedPatientId]);

  const handleSend = async (text, conversation) => {
    if (isTherapist && conversation) {
      await sendMessage(text, {
        patientId: conversation.patientId,
        patientName: conversation.patientName,
      });
    } else {
      await sendMessage(text);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-turquoise text-2xl font-bold">{t("messages.title")}</h1>
        <p className="text-turquoise-muted mt-1">
          {t(isTherapist ? "messages.therapistSubtitle" : "messages.userSubtitle")}
        </p>
      </div>

      <Card className="border-app bg-card-theme/95 overflow-hidden text-turquoise shadow-sm">
        <CardContent className="p-0">
          {isTherapist ? (
            <div className="flex min-h-0 flex-col md:min-h-[32rem] md:flex-row">
              <div className="border-b border-app md:w-64 md:border-b-0 md:border-r">
                <div className="border-b border-app px-4 py-3">
                  <h3 className="text-sm font-semibold">{t("messages.patients")}</h3>
                  <p className="text-turquoise-muted text-xs">
                    {t("messages.patientCount", { count: therapistPatients.length })}
                  </p>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {therapistPatients.length === 0 ? (
                    <p className="text-turquoise-muted p-4 text-sm">{t("messages.noPatients")}</p>
                  ) : (
                    therapistPatients.map((patient) => {
                      const conv = conversations.find((c) => c.patientId === patient.id);
                      const last = conv?.messages[conv.messages.length - 1];
                      const active = patient.id === selectedPatientId;
                      return (
                        <button
                          key={patient.id}
                          type="button"
                          onClick={() => setSelectedPatientId(patient.id)}
                          className={cn(
                            "flex w-full items-start gap-3 border-b border-app px-4 py-3 text-left transition-colors",
                            active ? "bg-teal-50 dark:bg-teal-900/30" : "hover:bg-teal-50/50"
                          )}
                        >
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-100 dark:bg-teal-900/50">
                            <User className="size-4 text-teal-600 dark:text-teal-400" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{patient.name}</p>
                            {patient.email && (
                              <p className="text-turquoise-muted truncate text-[10px]">{patient.email}</p>
                            )}
                            {last && (
                              <p className="text-turquoise-muted truncate text-xs">{last.body}</p>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col">
                <div className="flex border-b border-app">
                  <button
                    type="button"
                    onClick={() => setTherapistTab("overview")}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                      therapistTab === "overview"
                        ? "border-b-2 border-teal-500 text-teal-600 dark:text-teal-400"
                        : "text-turquoise-muted hover:text-turquoise"
                    )}
                  >
                    <Activity className="size-4" />
                    {t("therapist.tabOverview")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTherapistTab("messages")}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                      therapistTab === "messages"
                        ? "border-b-2 border-teal-500 text-teal-600 dark:text-teal-400"
                        : "text-turquoise-muted hover:text-turquoise"
                    )}
                  >
                    <MessageSquare className="size-4" />
                    {t("therapist.tabMessages")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTherapistTab("record")}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                      therapistTab === "record"
                        ? "border-b-2 border-teal-500 text-teal-600 dark:text-teal-400"
                        : "text-turquoise-muted hover:text-turquoise"
                    )}
                  >
                    <ClipboardList className="size-4" />
                    {t("therapist.tabRecord")}
                  </button>
                </div>

                {therapistTab === "overview" ? (
                  <div className="max-h-[520px] overflow-y-auto p-4">
                    <PatientOverview
                      patientId={selectedPatientId}
                      patientName={selectedPatientName}
                      compact
                    />
                  </div>
                ) : therapistTab === "record" ? (
                  <div className="max-h-[520px] overflow-y-auto">
                    <PatientRecord
                      patientId={selectedPatientId}
                      patientName={selectedPatientName}
                    />
                  </div>
                ) : (
                  <ChatPanel
                    conversation={activeConversation}
                    user={user}
                    onSend={handleSend}
                    lang={lang}
                    t={t}
                    canSend
                  />
                )}
              </div>
            </div>
          ) : hasTherapist ? (
            <ChatPanel
              conversation={activeConversation}
              user={user}
              onSend={handleSend}
              lang={lang}
              t={t}
              therapistName={myTherapist?.name}
              canSend
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="text-turquoise-muted mb-3 size-12" />
              <p className="text-turquoise-muted text-sm">{t("messages.noTherapistAssigned")}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-turquoise-muted text-center text-xs">
        {t("messages.hint")}{" "}
        <Link to="/emergency" className="text-teal-600 hover:underline dark:text-teal-400">
          {t("nav.emergency")}
        </Link>
      </p>
    </div>
  );
}
