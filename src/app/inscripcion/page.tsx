import { redirect } from "next/navigation";
import { getCurrentParticipant } from "@/lib/auth";
import { getEvent, getWishesByParticipant, getCluesByParticipant } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { addDaysToCalendarDate, formatCalendarDate, formatEventDateTime } from "@/lib/dates";
import { InscripcionWizard } from "./InscripcionWizard";

export default async function InscripcionPage() {
  const participant = await getCurrentParticipant();
  if (!participant) redirect("/");

  const event = await getEvent();
  if (!event) redirect("/");

  const [wishes, clues] = await Promise.all([
    getWishesByParticipant(participant.id),
    getCluesByParticipant(participant.id),
  ]);

  const clueDateLabels = [0, 1, 2].map((i) =>
    formatCalendarDate(addDaysToCalendarDate(event.clue_start_date, i)),
  );

  return (
    <Shell>
      <InscripcionWizard
        initialWishes={wishes.map((w) => ({ position: w.position, title: w.title, link: w.link }))}
        initialClues={clues.map((c) => ({ position: c.position, text: c.text }))}
        completed={participant.completed}
        readOnly={event.status === "drawn"}
        clueDateLabels={clueDateLabels}
        accessToken={participant.access_token}
        drawAtLabel={formatEventDateTime(event.draw_at)}
      />
    </Shell>
  );
}
