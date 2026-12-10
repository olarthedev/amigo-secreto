import { redirect } from "next/navigation";
import { getCurrentParticipant } from "@/lib/auth";
import { getEvent, getMyMission } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { MisionView } from "./MisionView";

export default async function MisionPage() {
  const participant = await getCurrentParticipant();
  if (!participant) redirect("/");

  const event = await getEvent();
  if (!event) redirect("/");
  if (event.status === "open") redirect("/sala");

  const mission = await getMyMission(participant.access_token);
  if (!mission.ready) redirect("/sala");

  return (
    <Shell>
      <MisionView mission={mission} />
    </Shell>
  );
}
