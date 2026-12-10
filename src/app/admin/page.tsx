import { isAdminAuthed } from "@/lib/auth";
import { getAssignmentCount, getEvent, getParticipantsOverview, listAdminAudit } from "@/lib/db";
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
    listAdminAudit(),
  ]);

  return (
    <>
      <SnowLayer />
      <AdminDashboard
        event={event}
        participants={participants}
        assignmentCount={assignmentCount}
        recentActions={recentActions}
        inviteCode={process.env.INVITE_CODE ?? null}
      />
    </>
  );
}
