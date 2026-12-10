import { redirect } from "next/navigation";
import { getCurrentParticipant } from "@/lib/auth";
import { countParticipants, getEvent, getMyMission } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { WaitingRoom } from "./WaitingRoom";
import { MissionView } from "./MissionView";

export default async function SalaPage() {
  const participant = await getCurrentParticipant();
  if (!participant) redirect("/");

  const event = await getEvent();
  if (!event) redirect("/");

  if (event.status === "open") {
    if (!participant.completed) redirect("/inscripcion");
    const { completed } = await countParticipants();
    return (
      <Shell>
        <WaitingRoom event={event} totalRegistered={completed} />
      </Shell>
    );
  }

  const mission = await getMyMission(participant.access_token);

  return (
    <Shell>
      <MissionView mission={mission} />
    </Shell>
  );
}
