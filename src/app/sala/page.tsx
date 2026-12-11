import { redirect } from "next/navigation";
import { getCurrentParticipant } from "@/lib/auth";
import { countParticipants, getEvent, getMyMission } from "@/lib/db";
import { formatEventDateTime } from "@/lib/dates";
import { Shell } from "@/components/Shell";
import { WaitingRoom } from "./WaitingRoom";

export default async function SalaPage() {
  const participant = await getCurrentParticipant();
  if (!participant) redirect("/");

  const event = await getEvent();
  if (!event) redirect("/");

  if (event.status === "open") {
    if (!participant.completed) redirect("/inscripcion");

    const { completed, total } = await countParticipants();
    return (
      <Shell watchDraw={false}>
        <WaitingRoom
          event={event}
          drawAtLabel={formatEventDateTime(event.draw_at)}
          initialCompleted={completed}
          initialTotal={total}
        />
      </Shell>
    );
  }

  // event.status === "drawn": quien se inscribió completo antes del sorteo tiene
  // asignación y pasa a /revelacion; quien no alcanzó a entrar se queda aquí.
  const mission = await getMyMission(participant.access_token);
  if (!mission.ready) {
    return (
      <Shell watchDraw={false}>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
          <h1 className="font-serif text-3xl">No alcanzaste a entrar en este sorteo</h1>
          <p className="text-[#D9D2C3]">Habla con el organizador.</p>
        </div>
      </Shell>
    );
  }

  redirect("/revelacion");
}
