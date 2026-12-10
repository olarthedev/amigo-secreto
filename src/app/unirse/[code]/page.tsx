import Link from "next/link";
import { redirect } from "next/navigation";
import { getEvent } from "@/lib/db";
import { getCurrentParticipant } from "@/lib/auth";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/Button";
import { JoinWizard } from "./JoinWizard";

export default async function JoinPage({ params }: { params: { code: string } }) {
  const inviteCode = process.env.INVITE_CODE;
  if (!inviteCode || params.code !== inviteCode) {
    return (
      <Shell>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
          <h1 className="font-serif text-3xl">Enlace no válido</h1>
          <p className="text-[#D9D2C3]">
            Este enlace de invitación no existe. Pide a quien organiza que te lo vuelva a compartir.
          </p>
        </div>
      </Shell>
    );
  }

  const participant = await getCurrentParticipant();
  if (participant) redirect("/inscripcion");

  const event = await getEvent();
  if (!event) {
    return (
      <Shell>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
          <h1 className="font-serif text-3xl">Aún no hay un misterio activo</h1>
          <p className="text-[#D9D2C3]">Quien organiza todavía no ha creado el evento en la base de datos.</p>
        </div>
      </Shell>
    );
  }

  if (event.status === "drawn") {
    return (
      <Shell>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="font-serif text-3xl">El sorteo ya se realizó</h1>
          <p className="text-[#D9D2C3]">Ya no es posible inscribirse.</p>
          <Link href="/">
            <Button>Volver al inicio</Button>
          </Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <JoinWizard />
    </Shell>
  );
}
