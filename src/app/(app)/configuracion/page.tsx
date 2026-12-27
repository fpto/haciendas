import { UnitToggle } from "@/components/UnitToggle";
import { getWeightUnit } from "@/lib/units";
import { getCurrentUser, isEditor } from "@/lib/auth";
import { updateWeightMode } from "@/actions/settings";
import { getWeightMode } from "@/lib/settings";
import { HaciendaConfigForm } from "@/components/entity-forms/HaciendaConfigForm";
import { HACIENDA_NAME } from "@/lib/brand";

export const dynamic = "force-dynamic";

export default async function ConfiguracionPage() {
  const [user, unit] = await Promise.all([getCurrentUser(), getWeightUnit()]);
  const weightMode = isEditor(user?.role) ? await getWeightMode() : null;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold tracking-tight text-slate-900">
        Configuración
      </h1>
      <p className="mb-5 text-sm text-slate-500">{HACIENDA_NAME}</p>
      <div className="max-w-2xl">
        <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="font-semibold text-slate-900">Unidad de peso</h2>
            <p className="text-sm text-slate-500">Se aplica a toda la aplicación en este navegador.</p>
          </div>
          <UnitToggle initial={unit} />
        </section>
        {weightMode && <HaciendaConfigForm action={updateWeightMode} weightMode={weightMode} />}
      </div>
    </div>
  );
}