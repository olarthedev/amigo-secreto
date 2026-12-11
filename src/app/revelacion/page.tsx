import { redirect } from "next/navigation";
import { getCurrentParticipant } from "@/lib/auth";
import { getEvent, getMyMission } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { MissionView } from "./MissionView";

export default async function RevelacionPage() {
  const participant = await getCurrentParticipant();
  if (!participant) redirect("/");

  const event = await getEvent();
  if (!event) redirect("/");
  if (event.status === "open") redirect("/sala");

  const mission = await getMyMission(participant.access_token);
  if (!mission.ready) redirect("/sala");

  return (
    <Shell watchDraw={false}>
      <MissionView mission={mission} />
    </Shell>
  );
}
