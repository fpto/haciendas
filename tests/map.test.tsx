import React from 'react';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {CorralSummary} from '../src/components/CorralSummary';

test('ficha del marcador con y sin lotes y enlace correcto',()=>{
 const point={id:7,label:'Corral <7>',lat:15,lng:-88,animalCount:2,comment:'Acceso norte',lots:['Lote A · 2 cab. · Potrero Sur']};
 const html=renderToStaticMarkup(<CorralSummary point={point}/>);
 for(const text of ['Corral &lt;7&gt;','2 cabezas','Potrero Sur','Acceso norte','/corrals/7']) assert.ok(html.includes(text),text);
 assert.match(renderToStaticMarkup(<CorralSummary point={{...point,lots:[],animalCount:0}}/>),/Sin lotes activos/);
});
