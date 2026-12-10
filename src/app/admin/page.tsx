import { isAdminAuthed } from "@/lib/auth";
import { getAssignmentCount, getEvent, getParticipantsOverview, listAdminAudit } from "@/lib/db";
import { formatEventDateTime } from "@/lib/dates";
import { SnowLayer } from "@/components/SnowLayer";
import { LoginForm } from "./LoginForm";
import { AdminDashboard } from "./AdminDashboard";

export default async function AdminPage() {
  if (!isAdminAuthed()) {
    return (
      <>
        <SnowLayer />
        <LoginForm />
      </>
    );
  }

  const [event, participants, assignmentCount, recentActions] = await Promise.all([
    getEvent(),
    getParticipantsOverview(),
    getAssignmentCount(),
    listAdminAudit(20),
  ]);

  const participantsWithLabels = participants.map((p) => ({
    ...p,
    createdAtLabel: formatEventDateTime(p.created_at),
  }));
  const actionsWithLabels = recentActions.map((a) => ({
    ...a,
    dateLabel: formatEventDateTime(a.created_at),
  }));

  return (
    <>
      <SnowLayer />
      <AdminDashboard
        event={event}
        drawAtLabel={event ? formatEventDateTime(event.draw_at) : null}
        participants={participantsWithLabels}
        assignmentCount={assignmentCount}
        recentActions={actionsWithLabels}
        inviteCode={process.env.INVITE_CODE ?? null}
      />
    </>
  );
}
