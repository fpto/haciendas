import { corralName } from "@/components/CorralSummary";
import { CorralIndexMap } from "@/components/CorralIndexMap";
import { normalizeLotStatus } from "@/lib/lotStatus";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { EmptyState, TableWrap, Th, Td, Card, Badge } from "@/components/ui";
import { CorralIcon, ChevronRightIcon, PlusIcon } from "@/components/icons";
import { fmtNumber, lotHeadcount } from "@/lib/utils";
import { getCurrentUser, isEditor } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CorralsPage() {
  const [corrals, user] = await Promise.all([
    prisma.corral.findMany({
      orderBy: [{ number: "asc" }],
      include: {
        lots: {
          select: {
            id: true, number: true, name: true, status: true,
            plot: { select: { number: true } },
            _count: { select: { animals: true } },
            weighings: {
              orderBy: [{ date: "desc" }, { id: "desc" }],
              take: 1,
              select: { animalCount: true },
            },
          },
        },
      },
    }),
    getCurrentUser(),
  ]);
  const canEdit = isEditor(user?.role);

  // Cabezas por corral: suma del número de cabezas de los lotes ubicados ahí.
  const headcount = (corral: (typeof corrals)[number]) =>
    corral.lots.reduce((sum, lot) => sum + lotHeadcount(lot), 0);

  const points = corrals.flatMap(c => {
    const { latitude: lat, longitude: lng } = c;
    if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)
      || Math.abs(lat) > 85.05 || Math.abs(lng) > 180) return [];
    const active = c.lots.filter(l => normalizeLotStatus(l.status) === "growing");
    return [{
      id: c.id, label: corralName(c.number || String(c.id)), lat, lng, comment: c.comment,
      animalCount: active.reduce((n,l) => n + lotHeadcount(l), 0),
      lots: active.map(l => [l.name || `Lote ${l.number || l.id}`, `${lotHeadcount(l)} cab.`,
        l.plot?.number ? `Potrero ${l.plot.number}` : "Sin potrero"].join(" · ")),
    }];
  });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Corrales
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {fmtNumber(corrals.length)} corrales registrados
          </p>
        </div>
        {canEdit && (
          <div className="flex items-center gap-2">
            <Link
              href="/corrals/import"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
            >
              <CorralIcon width={18} height={18} />
              Importar KMZ
            </Link>
            <Link
              href="/corrals/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.98]"
            >
              <PlusIcon width={18} height={18} />
              Nuevo corral
            </Link>
          </div>
        )}
      </div>

      {corrals.length === 0 ? (
        <EmptyState
          icon={<CorralIcon width={26} height={26} />}
          title="Sin corrales"
          description="Registra tus corrales con su ubicación para asignarles lotes de ganado."
          action={canEdit ? { href: "/corrals/new", label: "Nuevo corral" } : undefined}
        />
      ) : (
        <>
          {points.length > 0 && <CorralIndexMap points={points} />}
          {points.length < corrals.length && (
            <p className="mb-4 text-sm text-slate-600">Sin ubicación válida en el mapa: {corrals.length - points.length}. Consulte la lista.</p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
            {corrals.map((corral) => (
              <Link key={corral.id} href={`/corrals/${corral.id}`}>
                <Card className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-900">
                      {corralName(corral.number || String(corral.id))}
                    </p>
                    <Badge color="green">{fmtNumber(headcount(corral))} cab.</Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    {corral.latitude != null && corral.longitude != null
                      ? `${fmtNumber(corral.latitude, 4)}, ${fmtNumber(corral.longitude, 4)}`
                      : "Sin ubicación"}
                  </p>
                </Card>
              </Link>
            ))}
          </div>

          <div className="hidden lg:block">
            <TableWrap>
              <thead>
                <tr>
                  <Th>Corral</Th>
                  <Th>Ubicación</Th>
                  <Th className="text-right">Cabezas</Th>
                  <Th></Th>
                </tr>
              </thead>
              <tbody>
                {corrals.map((corral) => (
                  <tr key={corral.id} className="hover:bg-slate-50">
                    <Td className="font-semibold text-slate-900">
                      {corral.number ?? corral.id}
                    </Td>
                    <Td>
                      {corral.latitude != null && corral.longitude != null
                        ? `${fmtNumber(corral.latitude, 5)}, ${fmtNumber(corral.longitude, 5)}`
                        : "—"}
                    </Td>
                    <Td className="text-right">
                      <Badge color="green">{fmtNumber(headcount(corral))}</Badge>
                    </Td>
                    <Td>
                      <Link
                        href={`/corrals/${corral.id}`}
                        className="inline-flex text-brand-600"
                      >
                        <ChevronRightIcon />
                      </Link>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </div>
        </>
      )}
    </div>
  );
}