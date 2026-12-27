"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CorralSummary, type Point } from "./CorralSummary";
import "leaflet/dist/leaflet.css";

export function CorralIndexMap({points}: {points: Point[]}) {
  const host = useRef<HTMLDivElement>(null);
  const select = useRef<(id:number)=>void>(()=>{});
  const [active,setActive] = useState<{point:Point; node:HTMLElement; popup:import('leaflet').Popup} | null>(null);
  const [failed,setFailed] = useState(false);
  useEffect(()=>{ active?.popup.update(); },[active]);
  useEffect(()=>{
    let disposed = false;
    let map: import('leaflet').Map | undefined;
    let observer: ResizeObserver | undefined;
    import('leaflet').then(({default:L})=>{
      if(disposed || !host.current) return;
      const view = map = L.map(host.current,{scrollWheelZoom:false, maxZoom:20});
      const imagery=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{
        attribution:'Imágenes © Esri, Maxar, Earthstar Geographics',maxNativeZoom:18,maxZoom:20,
      }).addTo(view);
      imagery.on('tileerror',()=>setFailed(true));
      imagery.on('tileload',()=>setFailed(false));
      const bounds=L.latLngBounds([]);
      const markers=new Map<number,import('leaflet').Marker>();
      for(const point of points){
        const pos=L.latLng(point.lat,point.lng);
        bounds.extend(pos);
        const tag=document.createElement('span');
        tag.textContent=point.label.replace(/^Corral /,'');
        tag.className='flex h-10 min-w-10 w-max max-w-32 items-center justify-center rounded-full border-2 border-white bg-emerald-900 px-2 text-sm font-bold text-white shadow-lg';
        const icon=L.divIcon({className:'corral-pin',html:tag,iconSize:[40,40],iconAnchor:[20,20],popupAnchor:[0,-20]});
        const node=document.createElement('div');
        const marker=L.marker(pos,{icon,title:point.label,riseOnHover:true}).addTo(view);
        marker.getElement()?.setAttribute('aria-label',point.label);
        marker.bindPopup(node,{minWidth:185,maxWidth:230,maxHeight:195,autoPanPadding:[16,24]});
        marker.on('popupopen',()=>setActive({point,node,popup:marker.getPopup()!}));
        marker.on('popupclose',()=>setActive(a=>a?.node===node?null:a));
        markers.set(point.id,marker);
      }
      const fit=()=>view.fitBounds(bounds,{padding:[38,44],maxZoom:17});
      fit();
      select.current=id=>{
        const marker=markers.get(id);
        if(!marker){view.closePopup();fit();return;}
        view.setView(marker.getLatLng(),Math.max(view.getZoom(),17),{animate:false});
        marker.openPopup();
      };
      observer=new ResizeObserver(()=>view.invalidateSize());
      observer.observe(host.current);
    }).catch(()=>setFailed(true));
    return ()=>{disposed=true;observer?.disconnect();map?.remove();};
  },[points]);
  return <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
      <div><h2 className="font-bold text-slate-900">Mapa satelital</h2>
        <p className="text-sm text-slate-500">Toque un corral para ver sus datos.</p></div>
      <div className="flex items-center gap-3 text-sm">
        <select aria-label="Buscar corral en el mapa" className="max-w-48 rounded-lg border border-slate-300 bg-white p-2" value={active?.point.id ?? ''} onChange={e=>select.current(Number(e.target.value))}>
          <option value="">Elegir corral</option>
          {points.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <button type="button" className="font-semibold text-brand-600" onClick={()=>select.current(0)}>Ver todos</button>
      </div>
    </div>
    <div ref={host} aria-label="Mapa de corrales" className="isolate h-[55vh] min-h-96 max-h-[38rem] rounded-xl bg-slate-100" />
    {active && createPortal(<CorralSummary point={active.point}/>,active.node)}
    {failed && <p role="status">No se pudo cargar toda la imagen. Puede consultar la lista de abajo.</p>}
  </section>;
}
