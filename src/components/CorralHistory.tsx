import React from 'react';
import type { CorralEvaluation } from '@prisma/client';

type Photo = Pick<import('@prisma/client').CorralEvidence,'id'|'kind'|'lat'|'lng'|'meters'|'accuracy'|'captured'>;
const methods: Record<string,string> = {foto:'GPS fotográfico', compartido:'GPS compartido · no verifica la toma', declarado:'Declarado · sin GPS', inconsistente:'Inconsistente · revisar ubicación'};
type Row = {photos: Photo[]} & Omit<CorralEvaluation, 'corralId' | 'sourceKey' | 'received'>;
const date = new Intl.DateTimeFormat('es-HN', {timeZone:'America/Tegucigalpa', day:'2-digit',month:'2-digit',year:'numeric', hour:'numeric', minute:'2-digit'});

export function History({rows}: {rows:Row[]}) {
  return <section id="evaluaciones" className="mt-7 scroll-mt-16">
    <h2 className="mb-3 text-lg font-bold text-slate-900">Historial de evaluaciones</h2>
    {!rows.length && <p className="rounded-xl bg-white p-5 text-slate-500">Sin evaluaciones registradas para este corral.</p>}
    {rows.map((r,i) => {
      const checks = [['Agua abundante',r.quantity],['Calidad aparente del agua',r.quality],['Minerales',r.minerals],['Suplemento',r.supplement]] as const;
      const missing = ['agua','minerales','suplemento'].filter(k=>!r.photos.some(p=>p.kind===k));
      const risk = r.quantity === false || r.quality === false;
      const issue = r.minerals === false || r.supplement === false;
      const incomplete = r.countedHeads == null || checks.some(([,v])=>v==null) || !r.lots?.trim() || missing.length>0 || r.warnings.length>0 || r.method==='inconsistente';
      return <details key={r.id} open={i===0} className="mb-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
        <summary className="cursor-pointer font-semibold text-slate-800">
          <time dateTime={r.observed.toISOString()}>{date.format(r.observed)}</time> · {r.reporter}
          <span className={`ml-3 inline-block ${risk?'text-red-700':issue||incomplete?'text-amber-800':'text-green-700'}`}>
            {risk?'Crítico':issue?'Requiere atención':incomplete?'Incompleto':'Cumple'}
          </span>
          <span className="mt-1 block font-medium text-slate-600">{methods[r.method]}</span>
          <span className="mt-1 block text-slate-800">Conteo en campo: {r.countedHeads == null ? 'Sin conteo' : `${r.countedHeads.toLocaleString('es-HN')} ${r.countedHeads === 1 ? 'cabeza' : 'cabezas'}`}</span>
        </summary>
        {r.warnings.map(w=><p key={w} className="mt-2 text-amber-900">{w}</p>)}
        <dl className="my-4 grid gap-2 sm:grid-cols-2">
          {checks.map(([label,v])=><div key={label} className="flex justify-between gap-2 rounded-lg bg-slate-50 p-3"><dt>{label}</dt><dd className={v==null?'text-slate-500':v?'text-green-700':'font-semibold text-red-700'}>{v==null?'Sin confirmar':v?'Sí':'No'}</dd></div>)}
        </dl>
        <p className="whitespace-pre-wrap break-words"><strong>Lote y potrero al evaluar:</strong> {r.lots || 'Sin confirmar'}</p>
        {r.notes && <p className="mt-2 whitespace-pre-wrap break-words"><strong>Observaciones:</strong> {r.notes}</p>}
        {missing.length>0 && <p className="mt-2 text-slate-600">Sin foto: {missing.join(', ')}</p>}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {r.photos.map(p=><a key={p.id} href={`/api/evidencia/${p.id}`} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-slate-50 p-3">
            <img loading="lazy" className="mb-2 h-32 w-full rounded-lg object-cover" src={`/api/evidencia/${p.id}`} alt={`Evidencia de ${p.kind}`} />
            <strong className="capitalize">{p.kind}</strong>
            <div>{p.captured || 'Hora de captura desconocida'}</div>
            <div>{p.lat!=null && p.lng!=null ? `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}` : 'Sin GPS fotográfico'}</div>
            {p.meters!=null && <div>{p.meters.toFixed(1)} m al corral</div>}
            {p.accuracy!=null && <div>Precisión indicada: {p.accuracy.toFixed(1)} m</div>}
          </a>)}
        </div>
      </details>;
    })}
  </section>;
}