import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GamePlayer } from "@/components/game-player";
import { GAMES } from "@/lib/games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

export default function Play({ params }: PageProps<"/juegos/[id]/jugar">) {
  return (
    <Suspense fallback={<p className="neon-cyan">CARGANDO…</p>}>
      <PlayContent params={params} />
    </Suspense>
  );
}

async function PlayContent({
  params,
}: Pick<PageProps<"/juegos/[id]/jugar">, "params">) {
  const { id } = await params;
  const game = GAMES.find((g) => g.id === id);
  if (!game) notFound();

  return <GamePlayer game={game} />;
}
