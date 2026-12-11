import { redirect } from "next/navigation";
import { getCurrentParticipant } from "@/lib/auth";
import { countParticipants, getEvent, getMyMission } from "@/lib/db";
import { formatCalendarDate, formatEventDateTime } from "@/lib/dates";
import { Shell } from "@/components/Shell";
import { MisionView, type MisionViewMission } from "./MisionView";

export default async function MisionPage() {
  const participant = await getCurrentParticipant();
  if (!participant) redirect("/");
  if (!participant.completed) redirect("/inscripcion");

  const event = await getEvent();
  if (!event) redirect("/");

  if (event.status === "open") {
    const { completed, total } = await countParticipants();
    return (
      <Shell watchDraw={false}>
        <MisionView
          phase="open"
          drawAt={event.draw_at}
          drawAtLabel={formatEventDateTime(event.draw_at)}
          initialCompleted={completed}
          initialTotal={total}
        />
      </Shell>
    );
  }

  const mission = await getMyMission(participant.access_token);
  const missionView: MisionViewMission = mission.ready
    ? {
        ready: true,
        wishes: mission.wishes,
        clues: mission.clues.map((c) =>
          c.open ? c : { position: c.position, open: false, unlocksOnLabel: formatCalendarDate(c.unlocksOn) },
        ),
      }
    : mission;

  return (
    <Shell watchDraw={false}>
      <MisionView phase="drawn" mission={missionView} />
    </Shell>
  );
}
