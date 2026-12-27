import React from 'react';

export type Point = {
  id: number; label: string; lat: number; lng: number;
  animalCount: number; lots: string[]; comment: string | null;
};

export function CorralSummary({point}: {point: Point}) {
  return <div className="grid gap-2 break-words text-sm text-slate-700">
    <strong className="text-base text-slate-900">{point.label}</strong>
    <div>{point.animalCount.toLocaleString('es-HN')} {point.animalCount === 1 ? 'cabeza' : 'cabezas'} · {point.lots.length ? `Lotes activos: ${point.lots.length}` : 'Sin lotes activos'}</div>
    {point.lots.length > 0 && <ul className="divide-y divide-slate-200">{point.lots.map((lot,i)=><li key={i} className="py-1">{lot}</li>)}</ul>}
    {point.comment && <div className="whitespace-pre-wrap">{point.comment}</div>}
    <div className="text-xs text-slate-500">{point.lat.toFixed(5)}, {point.lng.toFixed(5)}</div>
    <a className="py-1 font-bold underline" href={`/corrals/${point.id}`}>Ver ficha del corral →</a>
  </div>;
}
