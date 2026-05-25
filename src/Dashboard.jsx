// src/Dashboard.jsx
import React, { useState } from 'react';
import StudentModal from './StudentModal';
import { Search, Plus, ChevronDown, User, Calendar, GraduationCap, X } from 'lucide-react';

export default function Dashboard({ 
  students, 
  configFinanzas, // 🌟 NUEVO: Recibe la configuración global de costos y eventos
  onUpdateGrades, 
  onUpdateSisat, 
  onUpdateHabilidades, 
  onUpdateFinanzas, 
  onAddStudent, 
  onDeleteStudent, 
  onToggleStatus 
}) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCycle, setSelectedCycle] = useState("2025-2026");
  const [selectedGradeFilter, setSelectedGradeFilter] = useState("TODOS");

  const [newName, setNewName] = useState("");
  const [newGrade, setNewGrade] = useState("3° GRADO"); // 🌟 Ajustado por defecto a tu grado actual
  const [newCycle, setNewCycle] = useState("2025-2026");

  const avaliableCycles = ["2025-2026", "2026-2027", "2027-2028", "2028-2029", "2029-2030"];
  const avaliableGrades = ["1° GRADO", "2° GRADO", "3° GRADO", "4° GRADO", "5° GRADO", "6° GRADO"];

  // Calcula el promedio general sumando los campos formativos de la NEM
  const getGeneralAverage = (student) => {
    let sum = 0;
    let totalItems = 0;
    
    ['T1', 'T2', 'T3'].forEach(t => {
      const trimData = student.grades[t];
      if (!trimData) return;
      
      const fields = [
        ...Object.values(trimData.lenguajes || {}),
        ...Object.values(trimData.saberes || {}),
        ...Object.values(trimData.etica || {}),
        ...Object.values(trimData.humano || {})
      ];
      
      fields.forEach(val => {
        if (Number(val) > 0) {
          sum += Number(val);
          totalItems++;
        }
      });
    });

    return totalItems > 0 ? (sum / totalItems).toFixed(1) : "0.0";
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCycle = student.cycle === selectedCycle;
    const matchesGrade = selectedGradeFilter === "TODOS" || student.grade === selectedGradeFilter;
    return matchesSearch && matchesCycle && matchesGrade;
  });

  const handleSubmitNewStudent = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddStudent(newName, newGrade, newCycle);
    setNewName("");
    setIsAddModalOpen(false);
  };

  return (
    <div style={{ padding: '30px 40px', width: '100%', boxSizing: 'border-box' }}>
      
      {/* BARRA SUPERIOR DE BÚSQUEDA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px', gap: '20px' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '600px' }}>
          <Search size={16} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="BUSCAR NOMBRE DEL ALUMNO..." 
            style={{ width: '100%', padding: '12px 20px 12px 46px', borderRadius: '30px', border: 'none', backgroundColor: '#f1f5f9', color: '#111e38', fontWeight: '600', fontSize: '0.8rem', outline: 'none' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: '30px', border: '1px solid #e2e8f0', padding: '0 16px' }}>
            <span style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 'bold', marginRight: '6px' }}>CICLO</span>
            <select 
              value={selectedCycle} 
              onChange={(e) => setSelectedCycle(e.target.value)}
              style={{ padding: '8px 20px 8px 0', border: 'none', backgroundColor: 'transparent', fontWeight: 'bold', color: '#111e38', fontSize: '0.75rem', outline: 'none', appearance: 'none', cursor: 'pointer' }}
            >
              {avaliableCycles.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown size={14} style={{ position: 'absolute', right: '14px', color: '#111e38', pointerEvents: 'none' }} />
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 'bold', color: '#111e38', fontSize: '0.8rem' }}>LUIS</div>
            <div style={{ color: '#10b981', fontSize: '0.6rem', fontWeight: 'bold' }}>PROFESOR VERIFICADO</div>
          </div>
          <div style={{ width: '36px', height: '36px', backgroundColor: '#111e38', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#ffffff', fontWeight: 'bold', fontSize: '0.9rem' }}>L</div>
        </div>
      </div>

      {/* TITULARES */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: '#111e38', letterSpacing: '-0.5px' }}>DASHBOARD</h1>
          <div style={{ color: '#10b981', fontSize: '0.65rem', fontWeight: 'bold', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '5px', height: '5px', backgroundColor: '#10b981', borderRadius: '50%' }}></span>
            ALUMNOS: {filteredStudents.length}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <select 
              value={selectedGradeFilter}
              onChange={(e) => setSelectedGradeFilter(e.target.value)}
              style={{ padding: '10px 35px 10px 16px', borderRadius: '30px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', fontWeight: 'bold', color: '#111e38', fontSize: '0.75rem', appearance: 'none', outline: 'none', cursor: 'pointer' }}
            >
              <option value="TODOS">TODOS LOS GRADOS</option>
              {avaliableGrades.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <ChevronDown size={14} style={{ position: 'absolute', right: '14px', color: '#111e38', pointerEvents: 'none' }} />
          </div>
          
          <button onClick={() => setIsAddModalOpen(true)} style={{ backgroundColor: '#111e38', color: '#ffffff', border: 'none', padding: '10px 20px', borderRadius: '30px', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={16} /> NUEVO ALUMNO
          </button>
        </div>
      </div>

      {/* GRID DE TARJETAS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '20px', width: '100%' }}>
        {filteredStudents.map(student => (
          <div 
            key={student.id}
            onClick={() => setSelectedStudent(student)}
            style={{ backgroundColor: '#ffffff', borderRadius: '24px', padding: '16px', width: '100%', maxWidth: '240px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'transform 0.2s', border: '1px solid #f1f5f9', boxSizing: 'border-box' }}
          >
            <div style={{ display: 'flex', justifyContext: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ width: '38px', height: '38px', backgroundColor: '#111e38', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#ffffff', fontSize: '1rem', fontWeight: 'bold' }}>
                {student.name[0]}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.55rem', color: '#94a3b8', fontWeight: 'bold' }}>GENERAL</div>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#111e38' }}>{getGeneralAverage(student)}</div>
              </div>
            </div>

            <h3 style={{ margin: '0 0 2px 0', fontSize: '1.1rem', fontWeight: '800', color: '#111e38' }}>{student.name}</h3>
            <p style={{ margin: 0, fontSize: '0.65rem', color: '#94a3b8', fontWeight: 'bold' }}>{student.grade} • {student.cycle}</p>
            <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: '12px 0' }} />

            {/* SISAT DINÁMICO */}
            <div style={{ display: 'flex', justifyContext: 'space-between', fontSize: '0.6rem', fontWeight: 'bold', marginBottom: '4px' }}>
              <span style={{ color: '#94a3b8' }}>SISAT TI</span>
              <span style={{ 
                color: student.sisat === 'SUPPORT' ? '#f43f5e' : student.sisat === 'DEVELOPMENT' ? '#eab308' : '#10b981', 
                fontWeight: '850' 
              }}>
                {student.sisat === 'SUPPORT' ? 'REQUIERE APOYO' : student.sisat === 'DEVELOPMENT' ? 'EN DESARROLLO' : 'ESPERADO'}
              </span>
            </div>
            <div style={{ width: '100%', height: '4px', backgroundColor: '#f1f5f9', borderRadius: '2px', marginBottom: '12px' }}>
              <div style={{ 
                width: student.sisat === 'SUPPORT' ? '33%' : student.sisat === 'DEVELOPMENT' ? '66%' : '100%', 
                height: '100%', 
                backgroundColor: student.sisat === 'SUPPORT' ? '#ff6b81' : student.sisat === 'DEVELOPMENT' ? '#eab308' : '#10b981', 
                borderRadius: '2px',
                transition: 'all 0.3s ease'
              }}></div>
            </div>

            <div 
              onClick={(e) => { e.stopPropagation(); onToggleStatus(student.id); }}
              style={{ backgroundColor: student.status === 'ADEUDO' ? '#fff5f5' : '#e6f7f0', borderRadius: '10px', padding: '6px', textAlign: 'center' }}
            >
              <div style={{ fontSize: '0.7rem', color: student.status === 'ADEUDO' ? '#f43f5e' : '#10b981', fontWeight: '800' }}>{student.status}</div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL AGREGAR ALUMNO */}
      {isAddModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(17, 30, 56, 0.4)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#ffffff', width: '100%', maxWidth: '440px', borderRadius: '28px', padding: '30px', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContext: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '900', color: '#111e38' }}>Registrar Nuevo Alumno</h3>
              <button onClick={() => setIsAddModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmitNewStudent} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 'bold', color: '#94a3b8' }}>NOMBRE COMPLETO</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={14} style={{ position: 'absolute', left: '12px', color: '#94a3b8' }} />
                  <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Ej. LUIS LOPEZ" style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.8rem', fontWeight: '600' }} />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 'bold', color: '#94a3b8' }}>GRADO ESCOLAR</label>
                <select value={newGrade} onChange={(e) => setNewGrade(e.target.value)} style={selectModalStyle}>
                  {avaliableGrades.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 'bold', color: '#94a3b8' }}>CICLO ESCOLAR</label>
                <select value={newCycle} onChange={(e) => setNewCycle(e.target.value)} style={selectModalStyle}>
                  {avaliableCycles.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContext: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} style={{ background: 'none', border: 'none', color: '#64748b', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ backgroundColor: '#111e38', color: '#ffffff', border: 'none', padding: '10px 20px', borderRadius: '14px', fontWeight: 'bold', fontSize: '0.75rem', cursor: 'pointer' }}>Alta Alumno</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLE ALUMNO CON CONEXIÓN GLOBAL */}
      {selectedStudent && (
        <StudentModal 
          student={students.find(s => s.id === selectedStudent.id)}
          configFinanzas={configFinanzas} // 🌟 PROP CLAVE ASIGNADA: Conecta la pestaña de finanzas con los eventos de la configuración
          onUpdate={onUpdateGrades}
          onUpdateSisat={onUpdateSisat}
          onUpdateHabilidades={onUpdateHabilidades}
          onUpdateFinanzas={onUpdateFinanzas}
          onDelete={(id) => { onDeleteStudent(id); setSelectedStudent(null); }}
          onClose={() => setSelectedStudent(null)} 
        />
      )}
    </div>
  );
}

const selectModalStyle = {
  width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.8rem', fontWeight: '600', color: '#111e38', backgroundColor: '#f8fafc', outline: 'none'
};