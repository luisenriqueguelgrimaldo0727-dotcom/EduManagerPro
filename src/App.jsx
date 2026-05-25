// src/App.jsx
import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import { LayoutDashboard, Users, FileText, Settings, GraduationCap, LogIn, LogOut, Lock } from 'lucide-react';

// 🌟 CONFIGURACIÓN DE FIREBASE: URL Base de tu base de datos Realtime Database
const FIREBASE_BASE_URL = "https://educoins-7fb80-default-rtdb.firebaseio.com/edumanager_usuarios";

// Meses oficiales que componen el ciclo escolar mexicano
const mesesCiclo = ['Septiembre', 'Octubre', 'Noviembre', 'Diciembre', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio'];

// Mapeo inteligente para generar los días laborables reales (Lunes a Viernes) basados en el año escolar
const obtenerDiasLaborablesPorMes = (mes) => {
  const mapeoAnios = {
    'Septiembre': 2025, 'Octubre': 2025, 'Noviembre': 2025, 'Diciembre': 2025,
    'Enero': 2026, 'Febrero': 2026, 'Marzo': 2026, 'Abril': 2026, 'Mayo': 2026, 'Junio': 2026, 'Julio': 2026
  };

  const mesesIndex = {
    'Septiembre': 8, 'Octubre': 9, 'Noviembre': 10, 'Diciembre': 11,
    'Enero': 0, 'Febrero': 1, 'Marzo': 2, 'Abril': 3, 'Mayo': 4, 'Junio': 5, 'Julio': 6
  };

  const anio = mapeoAnios[mes];
  const mesIndex = mesesIndex[mes];
  const diasEnMes = new Date(anio, mesIndex + 1, 0).getDate();
  const diasLaborables = [];
  const diasSemanaShort = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  for (let dia = 1; dia <= diasEnMes; dia++) {
    const fecha = new Date(anio, mesIndex, dia);
    const diaSemana = fecha.getDay();

    if (diaSemana !== 0 && diaSemana !== 6) {
      diasLaborables.push({
        numero: dia,
        etiqueta: `${diasSemanaShort[diaSemana]} ${dia < 10 ? '0' + dia : dia}`
      });
    }
  }
  return diasLaborables;
};

// Generamos 22 columnas de días para cubrir de forma estándar los días hábiles promedio de cualquier mes
const generarDiasDelMes = () => Array.from({ length: 22 }, (_, i) => i + 1);

// Función auxiliar para inicializar las 8 habilidades requeridas en 0 para cada mes
const crearEstructuraHabilidadesMensual = () => {
  const estructura = {};
  mesesCiclo.forEach(mes => {
    estructura[mes] = { 
      calculo: 0, 
      operaciones: 0, 
      razonamiento: 0, 
      lectura: 0, 
      escritura: 0, 
      comprension: 0, 
      legibilidad: 0, 
      segmentacion: 0 
    };
  });
  return estructura;
};

// Inicializador limpio para la base de datos de asistencia mensual de cada alumno
const crearEstructuraAsistencia = () => {
  const estructura = {};
  mesesCiclo.forEach(mes => {
    estructura[mes] = {}; 
  });
  return estructura;
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // 🌟 NUEVO: Estado para almacenar la carpeta sanitizada del usuario activo en Firebase
  const [userDbFolder, setUserDbFolder] = useState('');
  // 🌟 NUEVO: Estado de carga para esperar la respuesta de internet
  const [loading, setLoading] = useState(false);

  const [activeView, setActiveView] = useState('dashboard');
  const [activeAsistenciaMes, setActiveAsistenciaMes] = useState('Septiembre');
  
  const [configFinanzas, setConfigFinanzas] = useState({
    aseo: 400,
    examenes: 100,
    aportacion: 350,
    eventos: []
  });

  const [students, setStudents] = useState([]);

  // 🌟 NUEVO EFECTO: Carga los alumnos y costos de Firebase de manera aislada al verificar la sesión
  useEffect(() => {
    if (!isLoggedIn || !userDbFolder) return;

    const cargarDatosPrivados = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${FIREBASE_BASE_URL}/${userDbFolder}.json`);
        const data = await res.json();
        if (data) {
          if (data.students) {
            // Convertimos la colección de objetos indexados de Firebase a un arreglo React estándar
            const listaAlumnos = Object.keys(data.students).map(key => ({
              ...data.students[key]
            }));
            setStudents(listaAlumnos);
          } else {
            setStudents([]);
          }
          if (data.configFinanzas) {
            setConfigFinanzas({
              ...data.configFinanzas,
              eventos: data.configFinanzas.eventos ? Object.values(data.configFinanzas.eventos) : []
            });
          } else {
            setConfigFinanzas({ aseo: 400, examenes: 100, aportacion: 350, eventos: [] });
          }
        } else {
          // Espacio completamente nuevo para el usuario en la nube
          setStudents([]);
          setConfigFinanzas({ aseo: 400, examenes: 100, aportacion: 350, eventos: [] });
        }
      } catch (err) {
        console.error("Error al descargar de Firebase: ", err);
      } finally {
        setLoading(false);
      }
    };

    cargarDatosPrivados();
  }, [isLoggedIn, userDbFolder]);

  // 🌟 NUEVA FUNCIÓN CONTROLADORA: Sincroniza datos exclusivamente en la ruta del maestro logueado
  const sincronizarConFirebase = async (nuevosAlumnos, nuevaConfig) => {
    if (!userDbFolder) return;
    try {
      const alumnosObjeto = {};
      nuevosAlumnos.forEach(s => {
        alumnosObjeto[s.id] = s;
      });

      await fetch(`${FIREBASE_BASE_URL}/${userDbFolder}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          students: alumnosObjeto,
          configFinanzas: nuevaConfig || configFinanzas
        })
      });
    } catch (err) {
      console.error("Error en sincronización en la nube: ", err);
    }
  };

  const crearEstructuraFinanzas = (configActual) => {
    const configUsar = configActual || configFinanzas;
    const copiasMensuales = {};
    mesesCiclo.forEach(mes => {
      copiasMensuales[mes] = { cargo: 0, abono: 0 };
    });

    const eventosAlumnos = {};
    configUsar.eventos.forEach(evt => {
      eventosAlumnos[evt.id] = { abono: 0 };
    });

    return {
      tieneHermano: false,
      conceptosFijos: {
        aseo: { costo: configUsar.aseo, abono: 0 },
        examenes: { costo: configUsar.examenes, abono: 0 },
        aportacion: { costo: configUsar.aportacion, abono: 0 }
      },
      eventos: eventosAlumnos, 
      copias: copiasMensuales
    };
  };

  // 🌟 ACTUALIZADO: Permite ingresar con CUALQUIER nombre de usuario, aislando su ruta en Firebase
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (username.trim() !== '' && password === 'Luis2026') {
      // Limpiamos el texto para crear una ruta de base de datos segura (sin caracteres extraños)
      const carpetaValida = username.trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
      setUserDbFolder(carpetaValida);
      setIsLoggedIn(true);
      setLoginError('');
    } else if (username.trim() === '') {
      setLoginError('Por favor introduce un nombre de usuario.');
    } else {
      setLoginError('Contraseña incorrecta. Intenta de nuevo.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserDbFolder('');
    setUsername('');
    setPassword('');
    setStudents([]);
    setActiveView('dashboard');
  };

  const handleToggleAsistencia = (studentId, mes, dia) => {
    const nuevosAlumnos = students.map(s => {
      if (s.id !== studentId) return s;
      
      const currentMesData = { ...(s.asistenciaData?.[mes] || {}) };
      const currentStatus = currentMesData[dia] || '';

      let nextStatus = '';
      if (currentStatus === '') nextStatus = 'A';        
      else if (currentStatus === 'A') nextStatus = 'I';   
      else if (currentStatus === 'I') nextStatus = 'R';   
      else if (currentStatus === 'R') nextStatus = 'J';   
      else if (currentStatus === 'J') nextStatus = 'INH'; 
      else if (currentStatus === 'INH') nextStatus = 'CTE'; 
      else if (currentStatus === 'CTE') nextStatus = '';  

      return {
        ...s,
        asistenciaData: {
          ...(s.asistenciaData || crearEstructuraAsistencia()),
          [mes]: { ...currentMesData, [dia]: nextStatus }
        }
      };
    });
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };

  const calcularPorcentajeAsistencia = (student, mes) => {
    const dataMes = student.asistenciaData?.[mes] || {};
    const registros = Object.values(dataMes).filter(v => v !== '');
    
    const diasEvaluables = registros.filter(v => v !== 'INH' && v !== 'CTE' && v !== 'J');
    if (diasEvaluables.length === 0) return '100%';

    const asistenciasValidas = diasEvaluables.filter(v => v === 'A' || v === 'R').length;
    return `${Math.round((asistenciasValidas / diasEvaluables.length) * 100)}%`;
  };

  const getAsistenciaBadgeStyle = (status) => {
    switch (status) {
      case 'A': return { bg: '#e6f7f0', text: '#10b981' };     
      case 'I': return { bg: '#fff5f5', text: '#f43f5e' };     
      case 'R': return { bg: '#fef9c3', text: '#ca8a04' };     
      case 'J': return { bg: '#eff6ff', text: '#3b82f6' };     
      case 'INH': return { bg: '#f1f5f9', text: '#475569' };   
      case 'CTE': return { bg: '#f3e8ff', text: '#a855f7' };   
      default: return { bg: '#ffffff', text: '#cbd5e1' };      
    }
  };

  const updateStudentGrades = (studentId, trimestre, newGrades) => {
    const nuevosAlumnos = students.map(s => s.id === studentId ? { ...s, grades: { ...s.grades, [trimestre]: newGrades } } : s);
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };

  const updateStudentSisat = (studentId, trimestre, newSisatData) => {
    const nuevosAlumnos = students.map(s => {
      if (s.id === studentId) {
        const total = Object.values(newSisatData).reduce((a, b) => a + Number(b), 0);
        let globalStatus = "NORMAL";
        if (total > 0 && total <= 4) globalStatus = "SUPPORT";
        else if (total > 4 && total <= 7) globalStatus = "DEVELOPMENT";
        return { ...s, sisat: globalStatus, sisatData: { ...s.sisatData, [trimestre]: newSisatData } };
      }
      return s;
    });
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };

  const updateStudentHabilidades = (studentId, mes, newHabilidadesData) => {
    const nuevosAlumnos = students.map(s => s.id === studentId ? { ...s, habilidadesData: { ...s.habilidadesData, [mes]: newHabilidadesData } } : s);
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };

  const updateStudentFinanzas = (studentId, newFinanzasData) => {
    const nuevosAlumnos = students.map(s => {
      if (s.id === studentId) {
        const fijos = newFinanzasData.conceptosFijos;
        const cargoEscuela = Number(fijos.aseo.costo) + Number(fijos.examenes.costo) + (newFinanzasData.tieneHermano ? 0 : Number(fijos.aportacion.costo));
        const abonoEscuela = Number(fijos.aseo.abono) + Number(fijos.examenes.abono) + Number(fijos.aportacion.abono);

        return { ...s, status: (cargoEscuela - abonoEscuela) <= 0 ? 'REGULAR' : 'ADEUDO', finanzasData: newFinanzasData };
      }
      return s;
    });
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };

  const updateStudentDocumentos = (studentId, newDocumentosData) => {
    const nuevosAlumnos = students.map(s => s.id === studentId ? { ...s, documentosData: newDocumentosData } : s);
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };

  const handleAddEventoGlobal = (nombre, costo) => {
    setConfigFinanzas(prev => {
      const nuevoEvt = { id: Date.now(), nombre: nombre.toUpperCase(), costo: Number(costo) };
      const nuevaConfig = { ...prev, eventos: [...prev.eventos, nuevoEvt] };
      
      const nuevosAlumnos = students.map(student => {
        const currentFinanzas = student.finanzasData || {};
        const eventosActuales = currentFinanzas.eventos || {};
        const nuevosEventosAlumno = { ...eventosActuales, [nuevoEvt.id]: { abono: 0 } };
        
        return { ...student, finanzasData: { ...currentFinanzas, eventos: nuevosEventosAlumno } };
      });

      setStudents(nuevosAlumnos);
      sincronizarConFirebase(nuevosAlumnos, nuevaConfig);
      return nuevaConfig;
    });
  };

  const handleRemoveEventoGlobal = (id) => {
    setConfigFinanzas(prev => {
      const nuevaConfig = { ...prev, eventos: prev.eventos.filter(e => e.id !== id) };
      
      const nuevosAlumnos = students.map(student => {
        const currentFinanzas = student.finanzasData || {};
        const nuevosEventosAlumno = { ...currentFinanzas.eventos };
        delete nuevosEventosAlumno[id];

        return { ...student, finanzasData: { ...currentFinanzas, eventos: nuevosEventosAlumno } };
      });

      setStudents(nuevosAlumnos);
      sincronizarConFirebase(nuevosAlumnos, nuevaConfig);
      return nuevaConfig;
    });
  };

  const handleUpdateCostosFijos = (cambios) => {
    setConfigFinanzas(prev => {
      const nuevaConfig = { ...prev, ...cambios };
      
      const nuevosAlumnos = students.map(student => {
        const currentFinanzas = student.finanzasData;
        const fijos = currentFinanzas.conceptosFijos;

        const nuevosFijos = {
          aseo: { ...fijos.aseo, costo: cambios.aseo !== undefined ? Number(cambios.aseo) : fijos.aseo.costo },
          examenes: { ...fijos.examenes, costo: cambios.examenes !== undefined ? Number(cambios.examenes) : fijos.examenes.costo },
          aportacion: { ...fijos.aportacion, costo: cambios.aportacion !== undefined ? Number(cambios.aportacion) : fijos.aportacion.costo },
        };

        const cargoEscuela = nuevosFijos.aseo.costo + nuevosFijos.examenes.costo + (currentFinanzas.tieneHermano ? 0 : nuevosFijos.aportacion.costo);
        const abonoEscuela = nuevosFijos.aseo.abono + nuevosFijos.examenes.abono + nuevosFijos.aportacion.abono;

        return {
          ...student,
          status: (cargoEscuela - abonoEscuela) <= 0 ? 'REGULAR' : 'ADEUDO',
          finanzasData: { ...currentFinanzas, conceptosFijos: nuevosFijos }
        };
      });

      setStudents(nuevosAlumnos);
      sincronizarConFirebase(nuevosAlumnos, nuevaConfig);
      return nuevaConfig;
    });
  };

  const addStudent = (name, grade, cycle) => {
    const newStudent = {
      id: Date.now(),
      name: name.toUpperCase(),
      grade: grade || "3° GRADO",
      cycle: cycle || "2025-2026",
      sisat: "NORMAL",
      status: "REGULAR",
      grades: {
        T1: { lenguajes: { lenguajes: 0, ingles: 0, artes: 0, examen: 0 }, saberes: { saberes: 0, examen: 0 }, etica: { etica: 0, examen: 0 }, humano: { comunitario: 0, fisica: 0, examen: 0 } },
        T2: { lenguajes: { lenguajes: 0, ingles: 0, artes: 0, examen: 0 }, saberes: { saberes: 0, examen: 0 }, etica: { etica: 0, examen: 0 }, humano: { comunitario: 0, fisica: 0, examen: 0 } },
        T3: { lenguajes: { lenguajes: 0, ingles: 0, artes: 0, examen: 0 }, saberes: { saberes: 0, examen: 0 }, etica: { etica: 0, examen: 0 }, humano: { comunitario: 0, fisica: 0, examen: 0 } }
      },
      sisatData: { T1: { lectura: 0, escritura: 0, calculo: 0 }, T2: { lectura: 0, escritura: 0, calculo: 0 }, T3: { lectura: 0, escritura: 0, calculo: 0 } },
      habilidadesData: crearEstructuraHabilidadesMensual(),
      finanzasData: crearEstructuraFinanzas(configFinanzas),
      documentosData: {
        hojaDatos: false,
        curp: false,
        actaNacimiento: false,
        documentosNormativos: false
      },
      asistenciaData: crearEstructuraAsistencia()
    };
    const nuevosAlumnos = [...students, newStudent];
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };

  const deleteStudent = (id) => {
    const nuevosAlumnos = students.filter(s => s.id !== id);
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };
  
  const toggleStatus = (id) => {
    const nuevosAlumnos = students.map(s => s.id === id ? { ...s, status: s.status === 'ADEUDO' ? 'REGULAR' : 'ADEUDO' } : s);
    setStudents(nuevosAlumnos);
    sincronizarConFirebase(nuevosAlumnos, configFinanzas);
  };

  const diasVisiblesDelMes = obtenerDiasLaborablesPorMes(activeAsistenciaMes);

  // 🌟 NUEVO: Pantalla de bloqueo de carga mientras descarga datos de internet
  if (loading) {
    return (
      <div style={{ display: 'flex', width: '100vw', minHeight: '100vh', backgroundColor: '#111e38', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', color: '#ffffff', fontFamily: 'sans-serif', gap: '15px' }}>
        <GraduationCap size={48} className="animate-bounce" />
        <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Cargando espacio escolar privado...</h3>
        <p style={{ color: '#64748b', fontSize: '0.8rem' }}>Sincronizando alumnos del docente activo.</p>
      </div>
    );
  }

  // RENDER CONDICIONAL: Pantalla de bloqueo si no está autenticado
  if (!isLoggedIn) {
    return (
      <div style={{ display: 'flex', width: '100vw', minHeight: '100vh', backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif' }}>
        <div style={{ backgroundColor: '#ffffff', width: '100%', maxWidth: '400px', padding: '40px', borderRadius: '32px', boxShadow: '0 10px 30px rgba(17, 30, 56, 0.06)', border: '1px solid #e2e8f0', textAlign: 'center' }}>
          
          <div style={{ width: '60px', height: '60px', backgroundColor: '#111e38', borderRadius: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#ffffff', margin: '0 auto 20px auto' }}>
            <GraduationCap size={30} />
          </div>
          
          <h2 style={{ color: '#111e38', fontWeight: '900', margin: '0 0 6px 0', fontSize: '1.5rem' }}>EduManager Pro</h2>
          <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 30px 0', fontWeight: '500' }}>Inicia sesión para ingresar a tu espacio escolar privado</p>

          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
            <div>
              <label style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Nombre de Docente / Grupo</label>
              <input type="text" placeholder="Escribe tu nombre o usuario" value={username} onChange={(e) => setUsername(e.target.value)} style={loginInputStyle} required />
            </div>
            
            <div>
              <label style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Contraseña</label>
              <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={loginInputStyle} required />
            </div>

            {loginError && (
              <p style={{ color: '#f43f5e', fontSize: '0.78rem', margin: '4px 0 0 0', fontWeight: 'bold', textAlign: 'center' }}>{loginError}</p>
            )}

            <button type="submit" style={{ backgroundColor: '#111e38', color: '#ffffff', border: 'none', padding: '14px', borderRadius: '14px', fontWeight: 'bold', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
              <LogIn size={16} /> INGRESAR A MI GRUPO
            </button>
          </form>

          <div style={{ marginTop: '30px', borderTop: '1px solid #f1f5f9', paddingTop: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.68rem', fontWeight: 'bold' }}>
            <Lock size={12} /> ESPACIOS INDEPENDIENTES NEM
          </div>
        </div>
      </div>
    );
  }

  // RENDER PRINCIPAL DE LA APLICACIÓN (SI YA SE AUTENTICÓ)
  return (
    <div style={{ display: 'flex', width: '100vw', minHeight: '100vh', backgroundColor: '#f8fafc', position: 'relative', overflowX: 'hidden' }}>
      
      {/* SIDEBAR */}
      <aside style={{ width: '80px', backgroundColor: '#ffffff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', position: 'fixed', height: '100vh', left: 0, top: 0, zIndex: 100 }}>
        <div style={{ width: '44px', height: '44px', backgroundColor: '#111e38', borderRadius: '14px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#ffffff', marginBottom: '12px' }}>
          <GraduationCap size={22} />
        </div>

        {/* Identificador visual del usuario de la sesión actual */}
        <span style={{ fontSize: '9px', fontWeight: '900', color: '#10b981', textTransform: 'uppercase', marginBottom: '18px', textAlign: 'center', width: '90%', overflow: 'hidden', textOverflow: 'ellipsis' }}>{username}</span>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, width: '100%', alignItems: 'center' }}>
          <button onClick={() => setActiveView('dashboard')} title="Dashboard" style={iconButtonStyle(activeView === 'dashboard')}>
            <LayoutDashboard size={20} />
          </button>
          <button onClick={() => setActiveView('alumnos')} title="Concentrador General" style={iconButtonStyle(activeView === 'alumnos')}>
            <Users size={20} />
          </button>
          <button onClick={() => setActiveView('reportes')} title="Pase de Asistencia Mensual" style={iconButtonStyle(activeView === 'reportes')}>
            <FileText size={20} />
          </button>
          <button onClick={() => setActiveView('configuracion')} title="Configuración de Costos" style={iconButtonStyle(activeView === 'configuracion')}><Settings size={20} /></button>
        </nav>

        {/* Botón de salida interactivo ubicado en la parte inferior del menú lateral */}
        <button onClick={handleLogout} title="Cerrar Sesión Escolar" style={{ ...iconButtonStyle(false), color: '#f43f5e', marginTop: 'auto' }}>
          <LogOut size={20} />
        </button>
      </aside>

      {/* CONTENEDOR VISTA ACTUAL */}
      <div style={{ marginLeft: '80px', width: 'calc(100% - 80px)', minHeight: '100vh', boxSizing: 'border-box' }}>
        {activeView === 'dashboard' && (
          <Dashboard 
            students={students} 
            configFinanzas={configFinanzas}
            onUpdateGrades={updateStudentGrades} 
            onUpdateSisat={updateStudentSisat}
            onUpdateHabilidades={updateStudentHabilidades}
            onUpdateFinanzas={updateStudentFinanzas}
            onUpdateDocumentos={updateStudentDocumentos}
            onAddStudent={addStudent}
            onDeleteStudent={deleteStudent}
            onToggleStatus={toggleStatus}
          />
        )}
        
        {/* SÁBANA CONCENTRADORA (PAGOS PRIORITARIOS Y EXPEDIENTES) */}
        {activeView === 'alumnos' && (
          <div style={{ padding: '40px' }}>
            <div style={{ marginBottom: '25px' }}>
              <h2 style={{ color: '#111e38', fontWeight: '900', margin: 0 }}>👥 Sábana Concentradora: Pagos y Expedientes ({username})</h2>
              <p style={{ color: '#64748b', marginTop: '6px', fontSize: '0.85rem' }}>Estatus granular e individualizado de los 3 pagos prioritarios y la papelería obligatoria.</p>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '24px', border: '1px solid #e2e8f0', overflowX: 'auto', boxShadow: '0 4px 20px rgba(0,0,0,0.01)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.78rem', minWidth: '1050px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#111e38', color: '#ffffff' }}>
                    <th style={{ padding: '16px 20px', minWidth: '180px' }}>ALUMNO</th>
                    <th style={{ padding: '16px 15px', textAlign: 'center', backgroundColor: '#1e293b' }}>🧽 ASEO</th>
                    <th style={{ padding: '16px 15px', textAlign: 'center', backgroundColor: '#1e293b' }}>📝 EXÁMENES</th>
                    <th style={{ padding: '16px 15px', textAlign: 'center', backgroundColor: '#1e293b' }}>🏫 APORTACIÓN</th>
                    <th style={{ padding: '16px 15px', textAlign: 'center' }}>📄 HOJA DATOS</th>
                    <th style={{ padding: '16px 15px', textAlign: 'center' }}>🆔 CURP</th>
                    <th style={{ padding: '16px 15px', textAlign: 'center' }}>👶 ACTA NAC.</th>
                    <th style={{ padding: '16px 15px', textAlign: 'center' }}>🖋️ DOCS. NORM.</th>
                    <th style={{ padding: '16px 20px', textAlign: 'right' }}>EXPEDIENTE</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => {
                    const docs = student.documentosData || { hojaDatos: false, curp: false, actaNacimiento: false, documentosNormativos: false };
                    const totalEntregados = Object.values(docs).filter(Boolean).length;
                    
                    const fin = student.finanzasData?.conceptosFijos || { aseo: { costo: 400, abono: 0 }, examenes: { costo: 100, abono: 0 }, aportacion: { costo: 350, abono: 0 } };
                    const tieneHermano = student.finanzasData?.tieneHermano || false;

                    const isAseoCubierto = Number(fin.aseo.abono) >= Number(fin.aseo.costo);
                    const isExamenesCubierto = Number(fin.examenes.abono) >= Number(fin.examenes.costo);
                    const isAportacionCubierto = tieneHermano ? true : (Number(fin.aportacion.abono) >= Number(fin.aportacion.costo));

                    return (
                      <tr key={student.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 20px', fontWeight: 'bold', color: '#111e38' }}>{student.name}</td>
                        <td style={{ padding: '14px 15px', textAlign: 'center' }}>
                          <span style={{ backgroundColor: isAseoCubierto ? '#e6f7f0' : '#fff5f5', color: isAseoCubierto ? '#10b981' : '#f43f5e', padding: '4px 10px', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.72rem' }}>
                            {isAseoCubierto ? 'PAGADO' : `$${fin.aseo.costo - fin.aseo.abono} PEND.`}
                          </span>
                        </td>
                        <td style={{ padding: '14px 15px', textAlign: 'center' }}>
                          <span style={{ backgroundColor: isExamenesCubierto ? '#e6f7f0' : '#fff5f5', color: isExamenesCubierto ? '#10b981' : '#f43f5e', padding: '4px 10px', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.72rem' }}>
                            {isExamenesCubierto ? 'PAGADO' : `$${fin.examenes.costo - fin.examenes.abono} PEND.`}
                          </span>
                        </td>
                        <td style={{ padding: '14px 15px', textAlign: 'center' }}>
                          <span style={{ backgroundColor: tieneHermano ? '#f1f5f9' : (isAportacionCubierto ? '#e6f7f0' : '#fff5f5'), color: tieneHermano ? '#94a3b8' : (isAportacionCubierto ? '#10b981' : '#f43f5e'), padding: '4px 10px', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.72rem' }}>
                            {tieneHermano ? 'EXENTO (HERMANO)' : (isAportacionCubierto ? 'PAGADO' : `$${fin.aportacion.costo - fin.aportacion.abono} PEND.`)}
                          </span>
                        </td>
                        <td style={{ padding: '14px 15px', textAlign: 'center', color: docs.hojaDatos ? '#10b981' : '#cbd5e1', fontSize: '1.1rem', fontWeight: 'bold' }}>{docs.hojaDatos ? '✓' : '✕'}</td>
                        <td style={{ padding: '14px 15px', textAlign: 'center', color: docs.curp ? '#10b981' : '#cbd5e1', fontSize: '1.1rem', fontWeight: 'bold' }}>{docs.curp ? '✓' : '✕'}</td>
                        <td style={{ padding: '14px 15px', textAlign: 'center', color: docs.actaNacimiento ? '#10b981' : '#cbd5e1', fontSize: '1.1rem', fontWeight: 'bold' }}>{docs.actaNacimiento ? '✓' : '✕'}</td>
                        <td style={{ padding: '14px 15px', textAlign: 'center', color: docs.documentosNormativos ? '#10b981' : '#cbd5e1', fontSize: '1.1rem', fontWeight: 'bold' }}>{docs.documentosNormativos ? '✓' : '✕'}</td>
                        <td style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 'bold', color: totalEntregados === 4 ? '#10b981' : '#ca8a04' }}>{totalEntregados === 4 ? 'COMPLETO ✨' : `${totalEntregados} / 4`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {students.length === 0 && (
                <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>No hay alumnos registrados en esta sesión. Ve al Dashboard para añadir alumnos.</div>
              )}
            </div>
          </div>
        )}
        
        {/* PASE DE ASISTENCIA */}
        {activeView === 'reportes' && (
          <div style={{ padding: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
              <div>
                <h2 style={{ color: '#111e38', fontWeight: '900', margin: 0 }}>📊 Registro Mensual de Asistencia ({username})</h2>
                <p style={{ color: '#64748b', marginTop: '4px', fontSize: '0.82rem' }}>
                  Clic en las celdas para cambiar de estado: <span style={{color: '#10b981', fontWeight: 'bold'}}>A (Asistencia)</span> • <span style={{color: '#f43f5e', fontWeight: 'bold'}}>I (Inasistencia)</span> • <span style={{color: '#ca8a04', fontWeight: 'bold'}}>R</span> • <span style={{color: '#3b82f6', fontWeight: 'bold'}}>J</span> • <span style={{color: '#475569', fontWeight: 'bold'}}>INH</span> • <span style={{color: '#a855f7', fontWeight: 'bold'}}>CTE</span>.
                </p>
              </div>
              
              <div style={{ display: 'flex', backgroundColor: '#ffffff', padding: '4px', borderRadius: '30px', border: '1px solid #e2e8f0', overflowX: 'auto', gap: '4px', maxWidth: '100%' }}>
                {mesesCiclo.map(mes => (
                  <button key={mes} onClick={() => setActiveAsistenciaMes(mes)} style={{ backgroundColor: activeAsistenciaMes === mes ? '#111e38' : 'transparent', color: activeAsistenciaMes === mes ? '#ffffff' : '#64748b', border: 'none', padding: '6px 14px', borderRadius: '20px', fontWeight: 'bold', fontSize: '0.7rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    {mes}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '24px', border: '1px solid #e2e8f0', overflowX: 'auto', boxShadow: '0 4px 20px rgba(0,0,0,0.01)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', minWidth: '1150px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#111e38', color: '#ffffff' }}>
                    <th style={{ padding: '16px 20px', textAlign: 'left', position: 'sticky', left: 0, backgroundColor: '#111e38', zIndex: 10, minWidth: '220px' }}>ALUMNO</th>
                    <th style={{ padding: '16px 12px', textAlign: 'center', backgroundColor: '#1e293b', fontWeight: '900', width: '80px' }}>% ASIST.</th>
                    {diasVisiblesDelMes.map(dia => (
                      <th key={dia.numero} style={{ padding: '12px 2px', textAlign: 'center', minWidth: '42px', borderLeft: '1px solid #1e293b', fontSize: '0.65rem' }}>
                        {dia.etiqueta}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => (
                    <tr key={student.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '14px 20px', fontWeight: 'bold', color: '#111e38', position: 'sticky', left: 0, backgroundColor: '#ffffff', zIndex: 5, borderRight: '1px solid #e2e8f0' }}>
                        {student.name}
                      </td>
                      
                      <td style={{ padding: '14px 12px', textAlign: 'center', fontWeight: '900', color: '#111e38', backgroundColor: '#f8fafc', fontSize: '0.8rem', borderRight: '1px solid #e2e8f0' }}>
                        {calcularPorcentajeAsistencia(student, activeAsistenciaMes)}
                      </td>

                      {diasVisiblesDelMes.map(dia => {
                        const status = student.asistenciaData?.[activeAsistenciaMes]?.[dia.numero] || '';
                        const st = getAsistenciaBadgeStyle(status);
                        return (
                          <td 
                            key={dia.numero} 
                            onClick={() => handleToggleAsistencia(student.id, activeAsistenciaMes, dia.numero)}
                            style={{ 
                              padding: '10px 2px', textAlign: 'center', cursor: 'pointer', 
                              backgroundColor: st.bg, color: st.text, 
                              fontWeight: '900', borderLeft: '1px solid #f1f5f9',
                              transition: 'all 0.1s ease', userSelect: 'none', fontSize: '0.68rem'
                            }}
                          >
                            {status || '-'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VISTA DE CONFIGURACIÓN */}
        {activeView === 'configuracion' && (
          <ConfiguracionView 
            config={configFinanzas}
            onUpdateCostos={handleUpdateCostosFijos}
            onAddEvento={handleAddEventoGlobal}
            onRemoveEvento={handleRemoveEventoGlobal}
          />
        )}
      </div>
    </div>
  );
}

// Componente Interno para Vista de Configuración
function ConfiguracionView({ config, onUpdateCostos, onAddEvento, onRemoveEvento }) {
  const [nombreEvt, setNombreEvt] = useState('');
  const [costoEvt, setCostoEvt] = useState('');

  const submitEvento = (e) => {
    e.preventDefault();
    if (!nombreEvt || !costoEvt) return;
    onAddEvento(nombreEvt, costoEvt);
    setNombreEvt(''); setCostoEvt('');
  };

  return (
    <div style={{ padding: '40px', maxWidth: '800px' }}>
      <h2 style={{ color: '#111e38', fontWeight: '900', marginBottom: '6px' }}>⚙️ Configuración del Grupo</h2>
      <p style={{ color: '#64748b', marginBottom: '30px', fontSize: '0.9rem' }}>Controla los costos institucionales y añade eventos especiales que se gestionarán de forma separada.</p>

      {/* COSTOS INSTITUCIONALES */}
      <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '24px', padding: '24px', marginBottom: '30px' }}>
        <h3 style={{ color: '#111e38', fontSize: '1rem', fontWeight: 'bold', marginBottom: '16px' }}>💰 Cuotas Fijas Institucionales</h3>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>ASEO ESCOLAR ($)</label>
            <input type="number" value={config.aseo} onChange={(e) => onUpdateCostos({ aseo: e.target.value })} style={configInputStyle} />
          </div>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>EXÁMENES ($)</label>
            <input type="number" value={config.examenes} onChange={(e) => onUpdateCostos({ examenes: e.target.value })} style={configInputStyle} />
          </div>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <label style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>APORTACIÓN ($)</label>
            <input type="number" value={config.aportacion} onChange={(e) => onUpdateCostos({ aportacion: e.target.value })} style={configInputStyle} />
          </div>
        </div>
      </div>

      {/* EVENTOS DINÁMICOS */}
      <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '24px', padding: '24px' }}>
        <h3 style={{ color: '#111e38', fontSize: '1rem', fontWeight: 'bold', marginBottom: '6px' }}>🎉 Eventos y Gastos Extraordinarios (Aparte)</h3>
        <p style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '20px' }}>Los eventos añadidos aquí aparecerán en la pestaña financiera de cada alumno como un control independiente que no afecta el semáforo principal.</p>

        <form onSubmit={submitEvento} style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <input type="text" placeholder="Ej. EXCURSIÓN, FESTEJO DÍA DEL NIÑO, PLAYERA" value={nombreEvt} onChange={(e) => setNombreEvt(e.target.value)} style={{ ...configInputStyle, flex: 2 }} required />
          <input type="number" placeholder="Costo $" value={costoEvt} onChange={(e) => setCostoEvt(e.target.value)} style={{ ...configInputStyle, flex: 1 }} required />
          <input type="submit" style={{ backgroundColor: '#111e38', color: '#ffffff', border: 'none', padding: '0 24px', borderRadius: '12px', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer' }} value="AÑADIR" />
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {config.eventos.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8', fontSize: '0.8rem', border: '2px dashed #e2e8f0', borderRadius: '16px' }}>No hay eventos activos agregados.</div>
          ) : (
            config.eventos.map(evt => (
              <div key={evt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: '12px 20px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                <div>
                  <span style={{ fontWeight: 'bold', color: '#111e38', fontSize: '0.85rem' }}>{evt.nombre}</span>
                  <span style={{ marginLeft: '10px', backgroundColor: '#e2e8f0', color: '#475569', padding: '2px 8px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 'bold' }}>Cargo: ${evt.costo}</span>
                </div>
                <button type="button" onClick={() => onRemoveEvento(evt.id)} style={{ background: 'none', border: 'none', color: '#f43f5e', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer' }}>Eliminar</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// Estilos de la interfaz de Login
const loginInputStyle = { width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#111e38', fontSize: '0.88rem', fontWeight: '600', boxSizing: 'border-box', outline: 'none' };
const configInputStyle = { width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '0.85rem', fontWeight: 'bold', boxSizing: 'border-box', outline: 'none' };

const iconButtonStyle = (isActive) => ({
  width: '44px', height: '44px',
  backgroundColor: isActive ? '#111e38' : 'transparent',
  color: isActive ? '#ffffff' : '#64748b',
  border: 'none', borderRadius: '14px',
  display: 'flex', justifyContent: 'center', alignItems: 'center',
  cursor: 'pointer', transition: 'all 0.2s ease'
});