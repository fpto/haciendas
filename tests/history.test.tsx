import React from 'react';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { History } from '../src/components/CorralHistory';

test('muestra faltantes y responsable sin asumir que hay agua', () => {
 const report = {id:1, observed:new Date('2026-12-25T01:00:00Z'), countedHeads:null, reporter:'Prueba', quantity:false, quality:null, minerals:true, supplement:true, notes:'Seco', lots:'A en norte',method:"compartido", warnings:[], photos:[], shared:null};
 const html = renderToStaticMarkup(<History rows={[report]} />);
 for (const s of ['Prueba','Seco','Crítico','Sin confirmar','A en norte','24/12/2026']) assert.ok(html.includes(s),s);
 assert.ok(renderToStaticMarkup(<History rows={[]} />).includes('Sin evaluaciones'));
});
test('distingue las fuentes de ubicación sin certificar las fotos',()=>{
 for (const [method,label] of Object.entries({foto:'GPS fotográfico',compartido:'GPS compartido',declarado:'Declarado',inconsistente:'Inconsistente'})) {
 const html=renderToStaticMarkup(<History rows={[{id:2,observed:new Date(),countedHeads:null, reporter:'Prueba',quantity:true,quality:true,minerals:true,supplement:true,notes:null,lots:null,method,warnings:['Pendiente'],photos:[],shared:null}]}/>);
 assert.ok(html.includes(label),label);assert.ok(html.includes('Pendiente'));
 }
});
test('distingue el conteo real de cero del dato pendiente',()=>{
 for (const countedHeads of [null,0,31]) {
   const row={id:1,countedHeads,observed:new Date(),reporter:'Prueba',quantity:true,quality:true,minerals:true,supplement:true,notes:null,lots:'A',method:'foto',warnings:[],photos:[],shared:null};
   const html=renderToStaticMarkup(<History rows={[row]}/>);
   assert.ok(html.includes(countedHeads==null?'Sin conteo':`${countedHeads} cabezas`));
 }
});
