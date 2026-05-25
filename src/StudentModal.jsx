// src/StudentModal.jsx
import React, { useState, useEffect } from 'react';
import { X, Trash2, Download, Save, FileSpreadsheet, Activity, TrendingUp, CreditCard, FolderOpen } from 'lucide-react';

export default function StudentModal({ student, configFinanzas, onUpdate, onUpdateSisat, onUpdateHabilidades, onUpdateFinanzas, onUpdateDocumentos, onDelete, onClose }) {
  const [activeMainTab, setActiveMainTab] = useState('EVALUACIONES');
  const [activeTrimestre, setActiveTrimestre] = useState('T1');
  const [activeMes, setActiveMes] = useState('Septiembre');
  
  const [localGrades, setLocalGrades] = useState(null);
  const [localSisat, setLocalSisat] = useState({ lectura: 0, escritura: 0, calculo: 0 });
  const [localHabilidades, setLocalHabilidades] = useState({ calculo: 0, operaciones: 0, razonamiento: 0, lectura: 0, escritura: 0, comprension: 0, legibilidad: 0, segmentacion: 0 });
  const [localFinanzas, setLocalFinanzas] = useState(null);
  // 🌟 NUEVO: Estado local para el checklist de papelería
  const [localDocumentos, setLocalDocumentos] = useState({ hojaDatos: false, curp: false, actaNacimiento: false, documentosNormativos: false });

  const mesesCiclo = ['Septiembre', 'Octubre', 'Noviembre', 'Diciembre', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio'];

  const listadoHabilidades = [
    { key: 'calculo', label: 'Cálculo Mental' }, 
    { key: 'operaciones', label: 'Operaciones Básicas' }, 
    { key: 'razonamiento', label: 'Problemas de Razonamiento' },
    { key: 'lectura', label: 'Lectura' }, 
    { key: 'escritura', label: 'Escritura' }, 
    { key: 'comprension', label: 'Comprensión Lectora' }, 
    { key: 'legibilidad', label: 'Legibilidad de Trazo' }, 
    { key: 'segmentacion', label: 'Segmentación de Palabras' }
  ];

  const estructuraCampos = [
    { id: 'lenguajes', titulo: 'LENGUAJES', materias: [{ key: 'lenguajes', label: 'Lengua Materna' }, { key: 'ingles', label: 'Lengua Extranjera (Inglés)' }, { key: 'artes', label: 'Artes' }, { key: 'examen', label: 'Examen de Campo' }] },
    { id: 'saberes', titulo: 'SABERES Y PENSAMIENTO CIENTÍFICO', materias: [{ key: 'saberes', label: 'Matemáticas / Ciencias' }, { key: 'examen', label: 'Examen de Campo' }] },
    { id: 'etica', titulo: 'ÉTICA, NATURALEZA Y SOCIEDADES', materias: [{ key: 'etica', label: 'Conocimiento del Medio / Historia' }, { key: 'examen', label: 'Examen de Campo' }] },
    { id: 'humano', titulo: 'DE LO HUMANO Y LO COMUNITARIO', materias: [{ key: 'comunitario', label: 'Educación Socioemocional' }, { key: 'fisica', label: 'Educación Física' }, { key: 'examen', label: 'Examen de Campo' }] }
  ];

  useEffect(() => {
    if (student) {
      if (student.grades[activeTrimestre]) setLocalGrades(JSON.parse(JSON.stringify(student.grades[activeTrimestre])));
      if (student.sisatData && student.sisatData[activeTrimestre]) setLocalSisat(student.sisatData[activeTrimestre]);
      if (student.finanzasData) setLocalFinanzas(JSON.parse(JSON.stringify(student.finanzasData)));
      if (student.documentosData) setLocalDocumentos(student.documentosData);
    }
  }, [activeTrimestre, student]);

  useEffect(() => {
    if (student && student.habilidadesData && student.habilidadesData[activeMes]) {
      setLocalHabilidades(student.habilidadesData[activeMes]);
    }
  }, [activeMes, student]);

  if (!student || !localGrades || !localFinanzas) return null;

  const handleInputChange = (campoId, materiaKey, val) => {
    if (val === '') {
      setLocalGrades(prev => ({ ...prev, [campoId]: { ...prev[campoId], [materiaKey]: '' } }));
      return;
    }
    let num = parseFloat(val);
    if (isNaN(num)) num = 0; if (num > 10) num = 10; if (num < 0) num = 0;
    setLocalGrades(prev => ({ ...prev, [campoId]: { ...prev[campoId], [materiaKey]: num } }));
  };

  const handleFijoChange = (concepto, tipo, val) => {
    let num = parseFloat(val); if (isNaN(num)) num = 0;
    setLocalFinanzas(prev => ({ ...prev, conceptosFijos: { ...prev.conceptosFijos, [concepto]: { ...prev.conceptosFijos[concepto], [tipo]: num } } }));
  };

  const handleEventoAbonoChange = (evtId, val) => {
    let num = parseFloat(val); if (isNaN(num)) num = 0;
    setLocalFinanzas(prev => ({ ...prev, eventos: { ...prev.eventos, [evtId]: { abono: num } } }));
  };

  const handleCopiasChange = (mes, tipo, val) => {
    let num = parseFloat(val); if (isNaN(num)) num = 0;
    setLocalFinanzas(prev => ({ ...prev, copias: { ...prev.copias, [mes]: { ...prev.copias[mes], [tipo]: num } } }));
  };

  const calculateCampoAverage = (campoId) => {
    const campoObj = localGrades[campoId] || {}; const notas = Object.values(campoObj); if (notas.length === 0) return 0;
    const validNotas = notas.filter(n => n !== '' && !isNaN(Number(n))); if (validNotas.length === 0) return 0;
    return validNotas.reduce((acc, curr) => acc + Number(curr), 0) / validNotas.length;
  };

  const finalPeriodAvg = ((calculateCampoAverage('lenguajes') + calculateCampoAverage('saberes') + calculateCampoAverage('etica') + calculateCampoAverage('humano')) / 4).toFixed(1);

  const getBalancesSeparados = () => {
    let cargoEscuela = Number(localFinanzas.conceptosFijos.aseo.costo) + Number(localFinanzas.conceptosFijos.examenes.costo);
    if (!localFinanzas.tieneHermano) cargoEscuela += Number(localFinanzas.conceptosFijos.aportacion.costo);
    let abonoEscuela = Number(localFinanzas.conceptosFijos.aseo.abono) + Number(localFinanzas.conceptosFijos.examenes.abono) + Number(localFinanzas.conceptosFijos.aportacion.abono);
    (configFinanzas?.eventos || []).forEach(evt => {
      cargoEscuela += Number(evt.costo || 0); abonoEscuela += Number(localFinanzas.eventos?.[evt.id]?.abono || 0);
    });
    const saldoEscuela = cargoEscuela - abonoEscuela;

    let cargoCopias = 0; let abonoCopias = 0;
    Object.values(localFinanzas.copias).forEach(c => { cargoCopias += Number(c.cargo || 0); abonoCopias += Number(c.abono || 0); });
    return { cargoEscuela, abonoEscuela, saldoEscuela, cargoCopias, abonoCopias, saldoCopias: cargoCopias - abonoCopias };
  };

  const { cargoEscuela, abonoEscuela, saldoEscuela, cargoCopias, abonoCopias, saldoCopias } = getBalancesSeparados();

  // Contador para calcular el porcentaje de avance del expediente
  const docsContados = Object.values(localDocumentos).filter(Boolean).length;

  const handleSave = () => {
    if (activeMainTab === 'SISAT') {
      onUpdateSisat(student.id, 'T1', localSisat);
    } else if (activeMainTab === 'HABILIDADES') {
      onUpdateHabilidades(student.id, activeMes, localHabilidades);
    } else if (activeMainTab === 'FINANZAS') {
      onUpdateFinanzas(student.id, localFinanzas);
    } else if (activeMainTab === 'DOCUMENTOS') {
      onUpdateDocumentos(student.id, localDocumentos);
    } else {
      onUpdate(student.id, activeTrimestre, localGrades);
    }
    onClose();
  };

  const handleExportPDF = () => {
    const baseStyle = `
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #111e38; margin: 30px; }
        .header { border-bottom: 4px solid #111e38; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
        .title { font-size: 22px; font-weight: 900; color: #111e38; margin: 0; text-transform: uppercase; }
        .student-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 18px; font-size: 13px; display: flex; justify-content: space-between; margin-bottom: 20px; }
        .badge { background: #111e38; color: white; padding: 5px 12px; border-radius: 20px; font-weight: bold; font-size: 10px; text-transform: uppercase; }
        .section-title { font-size: 13px; font-weight: 800; background: #111e38; color: white; padding: 10px 14px; border-radius: 8px 8px 0 0; margin: 20px 0 0 0; display: flex; justify-content: space-between; }
        .report-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px; overflow: hidden; }
        .report-table th { background: #f1f5f9; padding: 10px 14px; font-size: 11px; text-align: left; color: #475569; }
        .report-table td { padding: 10px 14px; font-size: 12px; border-bottom: 1px solid #f1f5f9; }
        .status-pill { padding: 4px 10px; border-radius: 20px; font-weight: bold; font-size: 11px; display: inline-block; }
      </style>
    `;

    let htmlContent = `<html><head><title>Reporte - ${student.name}</title>${baseStyle}</head><body>`;
    htmlContent += `<div class="header"><div><h1 class="title">EDUMANAGER PRO</h1><span style="font-size: 10px; color: #64748b; font-weight: bold;">SISTEMA DE CONTROL PEDAGÓGICO E INSTITUCIONAL</span></div><div class="badge">${activeMainTab}</div></div><div class="student-card"><div><h3>${student.name}</h3><p>Ciclo Escolar: ${student.cycle} | Grado y Grupo: ${student.grade}</p></div><div style="text-align: right; font-size: 10px; color: #64748b;">Fecha: <br><strong>${new Date().toLocaleDateString('es-MX')}</strong></div></div>`;

    if (activeMainTab === 'EVALUACIONES') {
      htmlContent += `<div style="text-align:center; margin-bottom:20px; background:#f8fafc; border:1px solid #e2e8f0; padding:15px; border-radius:12px;"><span>PROMEDIO GENERAL:</span> <strong style="font-size:22px; color:#111e38; margin-left:10px;">${finalPeriodAvg}</strong></div>`;
      estructuraCampos.forEach(campo => {
        htmlContent += `<div class="section-title"><span>${campo.titulo}</span><span>Promedio: ${calculateCampoAverage(campo.id).toFixed(1)}</span></div><table class="report-table"><thead><tr><th>Asignatura</th><th style="text-align:center;">Nota</th></tr></thead><tbody>`;
        campo.materias.forEach(m => { htmlContent += `<tr><td>${m.label}</td><td style="text-align:center; font-weight:bold;">${localGrades[campo.id]?.[m.key] !== '' ? Number(localGrades[campo.id]?.[m.key]).toFixed(1) : '-'}</td></tr>`; });
        htmlContent += `</tbody></table>`;
      });
    } else if (activeMainTab === 'SISAT') {
      htmlContent += `<div class="section-title">Resultados SISAT - Trimestre ${activeTrimestre}</div><table class="report-table"><thead><tr><th>Componente</th><th style="text-align:right;">Estatus</th></tr></thead><tbody>`;
      ['lectura', 'escritura', 'calculo'].forEach(c => { const n = localSisat[c] || 0; htmlContent += `<tr><td>${c.toUpperCase()}</td><td style="text-align:right; font-weight:bold;">${n === 3 ? 'Esperado' : n === 2 ? 'En Desarrollo' : 'Apoyo'}</td></tr>`; });
      htmlContent += `</tbody></table>`;
    } else if (activeMainTab === 'HABILIDADES') {
      htmlContent += `<div class="section-title">Habilidades de ${activeMes}</div><table class="report-table"><thead><tr><th>Criterio</th><th style="text-align:right;">Nivel</th></tr></thead><tbody>`;
      listadoHabilidades.forEach(h => { htmlContent += `<tr><td>${h.label}</td><td style="text-align:right;">${localHabilidades[h.key] === 3 ? 'Esperado' : localHabilidades[h.key] === 2 ? 'En Desarrollo' : 'Apoyo'}</td></tr>`; });
      htmlContent += `</tbody></table>`;
    } else if (activeMainTab === 'FINANZAS') {
      htmlContent += `<table class="report-table"><thead><tr><th>Concepto</th><th>Saldo</th></tr></thead><tbody><tr><td>Cuenta Escuela</td><td>$${saldoEscuela}</td></tr><tr><td>Cuenta Copias</td><td>$${saldoCopias}</td></tr></tbody></table>`;
    } else if (activeMainTab === 'DOCUMENTOS') {
      htmlContent += `
        <div style="background: #e6f7f0; border: 1px solid #10b981; padding: 14px; border-radius: 10px; font-size: 12px; margin-bottom: 25px; color: #065f46; font-weight: 500;">
          <strong>CONSTANCIA DE EXPEDIENTE ESCOLAR:</strong> El suscrito docente certifica el estado de recepción de los documentos oficiales indispensables del alumno para el archivo de control escolar.
        </div>
        <div class="section-title">Cotejo de Papelería Oficial Obligatoria</div>
        <table class="report-table">
          <thead><tr><th>Documento Solicitado</th><th style="text-align: right;">Estado de Entrega</th></tr></thead>
          <tbody>
            <tr><td>Hoja de Datos Personales / Ficha de Inscripción</td><td style="text-align: right; font-weight: bold; color: ${localDocumentos.hojaDatos ? '#10b981' : '#f43f5e'}">${localDocumentos.hojaDatos ? 'ENTREGADO ✓' : 'PENDIENTE 🛑'}</td></tr>
            <tr><td>Clave Única de Registro de Población (CURP)</td><td style="text-align: right; font-weight: bold; color: ${localDocumentos.curp ? '#10b981' : '#f43f5e'}">${localDocumentos.curp ? 'ENTREGADO ✓' : 'PENDIENTE 🛑'}</td></tr>
            <tr><td>Acta de Nacimiento (Original o Copia Certificada)</td><td style="text-align: right; font-weight: bold; color: ${localDocumentos.actaNacimiento ? '#10b981' : '#f43f5e'}">${localDocumentos.actaNacimiento ? 'ENTREGADO ✓' : 'PENDIENTE 🛑'}</td></tr>
            <tr><td>Documentos Normativos (Reglamento Interno / Carta Compromiso)</td><td style="text-align: right; font-weight: bold; color: ${localDocumentos.documentosNormativos ? '#10b981' : '#f43f5e'}">${localDocumentos.documentosNormativos ? 'ENTREGADO ✓' : 'PENDIENTE 🛑'}</td></tr>
          </tbody>
        </table>
        <div style="margin-top: 15px; font-size: 11px; color: #64748b; text-align: right;">Estatus general del expediente: <strong>${docsContados} de 4 documentos entregados (${(docsContados * 25)}%)</strong></div>
      `;
    }

    htmlContent += `<div style="margin-top: 60px; display: flex; justify-content: space-between; page-break-inside: avoid;"><div style="width: 40%; border-top: 1px solid #cbd5e1; text-align: center; padding-top: 6px; font-size: 10px; color: #64748b; font-weight: bold;">FIRMA DEL DOCENTE FRENTE A GRUPO</div><div style="width: 40%; border-top: 1px solid #cbd5e1; text-align: center; padding-top: 6px; font-size: 10px; color: #64748b; font-weight: bold;">SELLO DE LA INSTITUCIÓN</div></div></body></html>`;

    let iframe = document.getElementById('print-iframe') || document.createElement('iframe');
    if (!iframe.id) { iframe.id = 'print-iframe'; iframe.style.position = 'fixed'; iframe.style.width = '0'; iframe.style.height = '0'; iframe.style.border = 'none'; document.body.appendChild(iframe); }
    const doc = iframe.contentWindow.document; doc.open(); doc.write(htmlContent); doc.close();
    setTimeout(() => { iframe.contentWindow.focus(); iframe.contentWindow.print(); }, 200);
  };

  const getOptionStyle = (objeto, componente, valorBoton, colorBase) => {
    const seleccionado = objeto[componente] === valorBoton;
    return { flex: 1, padding: '10px', borderRadius: '10px', border: seleccionado ? `2px solid ${colorBase}` : '1px solid #e2e8f0', backgroundColor: seleccionado ? `${colorBase}15` : '#ffffff', color: seleccionado ? colorBase : '#64748b', fontWeight: 'bold', fontSize: '0.7rem', cursor: 'pointer' };
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(17, 30, 56, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
      <div style={{ backgroundColor: '#ffffff', width: '94%', maxWidth: '1020px', borderRadius: '32px', padding: '30px', boxSizing: 'border-box', maxHeight: '92vh', overflowY: 'auto' }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '54px', height: '54px', backgroundColor: '#111e38', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#ffffff', fontSize: '1.4rem', fontWeight: 'bold' }}>{student.name[0]}</div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '800', color: '#111e38' }}>{student.name}</h2>
              <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                <span style={{ backgroundColor: '#e6f7f0', color: '#10b981', fontSize: '0.6rem', padding: '4px 10px', borderRadius: '10px', fontWeight: 'bold' }}>{student.grade}</span>
                <span style={{ backgroundColor: '#f1f5f9', color: '#94a3b8', fontSize: '0.6rem', padding: '4px 10px', borderRadius: '10px', fontWeight: 'bold' }}>{student.cycle}</span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto' }}>
            <button onClick={handleExportPDF} style={topBarBtnStyle}>
              <Download size={14} /> 
              EXPORTAR {activeMainTab}
            </button>
            <button onClick={() => { if(confirm(`¿Deseas eliminar la ficha?`)) onDelete(student.id); }} style={{ backgroundColor: '#fff5f5', color: '#f43f5e', border: 'none', padding: '10px 16px', borderRadius: '25px', fontWeight: 'bold', fontSize: '0.7rem', cursor: 'pointer' }}><Trash2 size={14} /></button>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={22} /></button>
          </div>
        </div>

        {/* MENU TABS */}
        <div style={{ display: 'flex', borderBottom: '2px solid #f1f5f9', marginBottom: '25px', overflowX: 'auto' }}>
          {[
            { id: 'EVALUACIONES', label: 'EVALUACIONES', icon: <FileSpreadsheet size={16} /> },
            { id: 'SISAT', label: 'SISAT', icon: <Activity size={16} /> },
            { id: 'HABILIDADES', label: 'HABILIDADES', icon: <TrendingUp size={16} /> },
            { id: 'FINANZAS', label: 'FINANZAS', icon: <CreditCard size={16} /> },
            { id: 'DOCUMENTOS', label: 'DOCUMENTOS EXPEDIENTE', icon: <FolderOpen size={16} /> }
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveMainTab(tab.id)} style={{ background: 'none', border: 'none', padding: '12px 18px', fontSize: '0.75rem', fontWeight: 'bold', color: activeMainTab === tab.id ? '#111e38' : '#94a3b8', borderBottom: activeMainTab === tab.id ? '3px solid #111e38' : '3px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* SELECTORES DINÁMICOS */}
        {activeMainTab !== 'FINANZAS' && activeMainTab !== 'DOCUMENTOS' && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            {activeMainTab === 'HABILIDADES' ? (
              <div style={{ display: 'flex', backgroundColor: '#f8fafc', padding: '4px', borderRadius: '30px', border: '1px solid #e2e8f0', overflowX: 'auto', gap: '4px', maxWidth: '100%', boxSizing: 'border-box' }}>
                {mesesCiclo.map((mes) => (
                  <button key={mes} onClick={() => setActiveMes(mes)} style={{ backgroundColor: activeMes === mes ? '#111e38' : 'transparent', color: activeMes === mes ? '#ffffff' : '#64748b', border: 'none', padding: '8px 16px', borderRadius: '25px', fontWeight: 'bold', fontSize: '0.68rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    {mes}
                  </button>
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', backgroundColor: '#f8fafc', padding: '4px', borderRadius: '30px', border: '1px solid #e2e8f0' }}>
                {['T1', 'T2', 'T3'].map((t) => <button key={t} onClick={() => setActiveTrimestre(t)} style={{ backgroundColor: activeTrimestre === t ? '#111e38' : 'transparent', color: activeTrimestre === t ? '#ffffff' : '#94a3b8', border: 'none', padding: '8px 24px', borderRadius: '25px', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer' }}>TRIMESTRE {t}</button>)}
              </div>
            )}
          </div>
        )}

        {/* EVALUACIONES */}
        {activeMainTab === 'EVALUACIONES' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: '20px', padding: '14px 24px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '900', color: '#111e38' }}>PROMEDIO GENERAL FINAL ({activeTrimestre})</span>
              <div style={{ backgroundColor: parseFloat(finalPeriodAvg) >= 6 ? '#10b981' : '#f43f5e', color: '#ffffff', padding: '6px 18px', borderRadius: '14px', fontSize: '1.2rem', fontWeight: '900' }}>{finalPeriodAvg}</div>
            </div>
            {estructuraCampos.map((campo) => {
              const avg = calculateCampoAverage(campo.id);
              return (
                <div key={campo.id} style={{ border: '1px solid #e2e8f0', borderRadius: '20px', overflow: 'hidden' }}>
                  <div style={{ backgroundColor: '#111e38', color: 'white', padding: '12px 20px', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>{campo.titulo}</span>
                    <span style={{ backgroundColor: avg >= 8 ? '#10b981' : avg >= 6 ? '#ca8a04' : '#f43f5e', padding: '4px 12px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>PROMEDIO: {avg.toFixed(1)}</span>
                  </div>
                  <div style={{ padding: '15px', display: 'flex', gap: '15px', flexWrap: 'wrap', backgroundColor: '#ffffff' }}>
                    {campo.materias.map(m => (
                      <div key={m.key} style={{ flex: 1, minWidth: '150px', display: 'flex', flexDrawing: 'column', gap: '4px', flexDirection: 'column' }}>
                        <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>{m.label}</span>
                        <input type="number" step="0.1" value={localGrades[campo.id]?.[m.key] === 0 ? '' : localGrades[campo.id]?.[m.key]} onChange={(e) => handleInputChange(campo.id, m.key, e.target.value)} style={inputStyle} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SISAT */}
        {activeMainTab === 'SISAT' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', marginBottom: '30px' }}>
            {['lectura', 'escritura', 'calculo'].map((comp) => (
              <div key={comp} style={{ backgroundColor: '#f8fafc', padding: '16px 24px', borderRadius: '20px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '900', textTransform: 'uppercase', minWidth: '140px' }}>{comp === 'calculo' ? 'Cálculo Mental' : comp}</span>
                <div style={{ display: 'flex', gap: '10px', flex: 1, maxWidth: '550px', width: '100%' }}>
                  <button onClick={() => setLocalSisat(p => ({ ...p, [comp]: 1 }))} style={getOptionStyle(localSisat, comp, 1, '#f43f5e')}>🛑 REQ. APOYO</button>
                  <button onClick={() => setLocalSisat(p => ({ ...p, [comp]: 2 }))} style={getOptionStyle(localSisat, comp, 2, '#ca8a04')}>🟡 EN DESARROLLO</button>
                  <button onClick={() => setLocalSisat(p => ({ ...p, [comp]: 3 }))} style={getOptionStyle(localSisat, comp, 3, '#10b981')}>🟢 ESPERADO</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* HABILIDADES */}
        {activeMainTab === 'HABILIDADES' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px' }}>
            {listadoHabilidades.map((habil) => (
              <div key={habil.key} style={{ backgroundColor: '#f8fafc', padding: '14px 20px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#111e38', width: '200px' }}>{habil.label}</span>
                <div style={{ display: 'flex', gap: '10px', flex: 1, maxWidth: '550px', width: '100%' }}>
                  <button onClick={() => setLocalHabilidades(p => ({ ...p, [habil.key]: 1 }))} style={getOptionStyle(localHabilidades, habil.key, 1, '#f43f5e')}>REQUIERE APOYO</button>
                  <button onClick={() => setLocalHabilidades(p => ({ ...p, [habil.key]: 2 }))} style={getOptionStyle(localHabilidades, habil.key, 2, '#ca8a04')}>EN DESARROLLO</button>
                  <button onClick={() => setLocalHabilidades(p => ({ ...p, [habil.key]: 3 }))} style={getOptionStyle(localHabilidades, habil.key, 3, '#10b981')}>NIVEL ESPERADO</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* FINANZAS */}
        {activeMainTab === 'FINANZAS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', marginBottom: '35px' }}>
            <div style={{ display: 'flex', gap: '20px' }}>
              <div style={{ ...kpiFinStyle, borderLeft: '5px  solid #f43f5e' }}><span>CUENTAS GENERALES ESCUELA</span><div style={{ fontSize: '1.3rem', fontWeight: '900', color: saldoEscuela <= 0 ? '#10b981' : '#f43f5e', marginTop: '2px' }}>{saldoEscuela <= 0 ? 'PAGADO ✨' : `PENDIENTE: $${saldoEscuela}`}</div></div>
              <div style={{ ...kpiFinStyle, borderLeft: '5px  solid #ca8a04', backgroundColor: '#f8fafc' }}><span>CONTROL INTERNO COPIAS</span><div style={{ fontSize: '1.3rem', fontWeight: '900', color: saldoCopias <= 0 ? '#10b981' : '#ca8a04', marginTop: '2px' }}>{saldoCopias <= 0 ? 'AL CORRIENTE ✓' : `PENDIENTE: $${saldoCopias}`}</div></div>
            </div>

            <div style={{ backgroundColor: '#f1f5f9', padding: '16px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #e2e8f0' }}>
              <div><strong>Regla de Hermanos Institucional</strong><span style={{ fontSize: '0.7rem', color: '#64748b' }}>Exime el cobro de la Aportación (${configFinanzas?.aportacion || 350}).</span></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer' }}><input type="checkbox" checked={localFinanzas.tieneHermano} onChange={(e) => setLocalFinanzas(p => ({ ...p, tieneHermano: e.target.checked }))} style={{ width: '18px', height: '18px' }} /> ¿Tiene Hermanos?</label>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '20px', overflow: 'hidden' }}>
              <div style={{ backgroundColor: '#111e38', color: 'white', padding: '12px 20px', fontWeight: 'bold' }}>PAGOS GENERALES OBLIGATORIOS (ESCUELA)</div>
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#ffffff' }}>
                <div style={finRowStyle}><span>Aseo Escolar</span><div><span style={{ fontSize: '0.75rem', color: '#64748b' }}>Cargo: ${localFinanzas.conceptosFijos.aseo.costo}</span><input type="number" value={localFinanzas.conceptosFijos.aseo.abono} onChange={(e) => handleFijoChange('aseo', 'abono', e.target.value)} style={finInputStyle} /></div></div>
                <div style={finRowStyle}><span>Material de Exámenes</span><div><span style={{ fontSize: '0.75rem', color: '#64748b' }}>Cargo: ${localFinanzas.conceptosFijos.examenes.costo}</span><input type="number" value={localFinanzas.conceptosFijos.examenes.abono} onChange={(e) => handleFijoChange('examenes', 'abono', e.target.value)} style={finInputStyle} /></div></div>
                <div style={{ ...finRowStyle, opacity: localFinanzas.tieneHermano ? 0.5 : 1 }}><span>Aportación</span><div><span style={{ fontSize: '0.75rem', color: '#64748b' }}>Cargo: ${localFinanzas.tieneHermano ? '0' : localFinanzas.conceptosFijos.aportacion.costo}</span><input type="number" disabled={localFinanzas.tieneHermano} value={localFinanzas.tieneHermano ? 0 : localFinanzas.conceptosFijos.aportacion.abono} onChange={(e) => handleFijoChange('aportacion', 'abono', e.target.value)} style={finInputStyle} /></div></div>
              </div>
            </div>

            {(configFinanzas?.eventos || []).length > 0 && (
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '20px', overflow: 'hidden' }}>
                <div style={{ backgroundColor: '#0f172a', color: 'white', padding: '12px 20px', fontWeight: 'bold' }}>EVENTOS EXTRAORDINARIOS ACTIVOS</div>
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#ffffff' }}>
                  {configFinanzas.eventos.map(evt => {
                    const abonoAlumno = localFinanzas.eventos?.[evt.id]?.abono || 0;
                    return (
                      <div key={evt.id} style={finRowStyle}>
                        <span style={{ fontWeight: 'bold', fontSize: '0.8rem' }}>🎉 {evt.nombre}</span>
                        <div><span style={{ fontSize: '0.75rem', color: '#64748b', marginRight: '10px' }}>Cargo: ${evt.costo}</span><input type="number" value={abonoAlumno === 0 ? '' : abonoAlumno} placeholder="0" onChange={(e) => handleEventoAbonoChange(evt.id, e.target.value)} style={finInputStyle} /></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '20px', overflow: 'hidden' }}>
              <div style={{ backgroundColor: '#475569', color: 'white', padding: '12px 20px', fontWeight: 'bold' }}>CONTROL INTERNO DE COPIAS (MAESTRO)</div>
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '230px', overflowY: 'auto', backgroundColor: '#ffffff' }}>
                {mesesCiclo.map(m => {
                  const mesData = localFinanzas.copias[m] || { cargo: 0, abono: 0 };
                  return (
                    <div key={m} style={finRowStyle}><span style={{ fontWeight: '700', fontSize: '0.75rem' }}>{m}</span><div style={{ display: 'flex', gap: '15px' }}><div><span>Cargo:</span><input type="number" value={mesData.cargo} onChange={(e) => handleCopiasChange(m, 'cargo', e.target.value)} style={{ ...finInputStyle, width: '70px' }} /></div><div><span>Abono:</span><input type="number" value={mesData.abono} onChange={(e) => handleCopiasChange(m, 'abono', e.target.value)} style={{ ...finInputStyle, width: '70px' }} /></div></div></div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* PEK_CHECKLIST DE EXPEDIENTES Y DOCUMENTOS */}
        {activeMainTab === 'DOCUMENTOS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', marginBottom: '30px' }}>
            <div style={{ display: 'flex', justifyType: 'space-between', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: '20px', padding: '16px 24px', border: '1px solid #e2e8f0' }}>
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: '900', color: '#111e38', display: 'block' }}>AVANCE DEL EXPEDIENTE DEL ALUMNO</span>
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Control de papelería física requerida por la dirección y normativas vigentes.</span>
              </div>
              <div style={{ backgroundColor: docsContados === 4 ? '#10b981' : '#ca8a04', color: '#ffffff', padding: '6px 18px', borderRadius: '14px', fontSize: '1rem', fontWeight: '900' }}>
                {docsContados === 4 ? 'EXPEDIENTE COMPLETO ✓' : `${docsContados} DE 4 ENTREGADOS`}
              </div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '24px', backgroundColor: '#ffffff', overflow: 'hidden' }}>
              {[
                { id: 'hojaDatos', label: 'Hoja de Datos Personales / Inscripción', desc: 'Ficha médica, contactos de emergencia y firmas de tutores.' },
                { id: 'curp', label: 'Clave Única de Registro de Población (CURP)', desc: 'Formato actualizado con código de verificación QR.' },
                { id: 'actaNacimiento', label: 'Acta de Nacimiento', desc: 'Copia certificada u original legible para validación de edad.' },
                { id: 'documentosNormativos', label: 'Documentos Normativos', desc: 'Reglamento interno escolar firmado y carta de corresponsabilidad NEM.' }
              ].map((doc) => (
                <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', borderBottom: '1px solid #f1f5f9', backgroundColor: localDocumentos[doc.id] ? '#e6f7f020' : 'transparent' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <strong style={{ color: '#111e38', fontSize: '0.85rem' }}>{doc.label}</strong>
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{doc.desc}</span>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={() => setLocalDocumentos(p => ({ ...p, [doc.id]: !p[doc.id] }))} 
                    style={{
                      border: 'none', borderRadius: '12px', padding: '10px 22px', fontSize: '0.7rem', fontWeight: 'bold', cursor: 'pointer',
                      backgroundColor: localDocumentos[doc.id] ? '#10b981' : '#f1f5f9',
                      color: localDocumentos[doc.id] ? '#ffffff' : '#64748b',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {localDocumentos[doc.id] ? '✓ ENTREGADO' : '🛑 PENDIENTE'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FOOTER */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '20px' }}>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem' }}>DESCARTAR</button>
          <button onClick={handleSave} style={{ backgroundColor: '#111e38', color: '#ffffff', border: 'none', padding: '12px 28px', borderRadius: '25px', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}><Save size={16} /> GUARDAR FICHA</button>
        </div>

      </div>
    </div>
  );
}

const kpiFinStyle = { flex: 1, border: '1px solid #e2e8f0', padding: '14px', borderRadius: '16px', textAlign: 'center', fontSize: '0.65rem', fontWeight: 'bold', color: '#64748b' };
const finRowStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' };
const finInputStyle = { width: '130px', padding: '8px 10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontWeight: 'bold', fontSize: '0.8rem', textAlign: 'center', outline: 'none' };
const topBarBtnStyle = { backgroundColor: '#f1f5f9', color: '#111e38', border: 'none', padding: '10px 16px', borderRadius: '25px', fontWeight: 'bold', fontSize: '0.7rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' };
const inputStyle = { width: '100%', padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#111e38', fontWeight: 'bold', fontSize: '0.85rem', outline: 'none' };