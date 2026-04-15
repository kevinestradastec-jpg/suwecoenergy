import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Users, FileText, CheckCircle, ChevronRight, ChevronLeft, Printer, Save, DollarSign, TrendingUp } from 'lucide-react';
import PayrollAuth from './PayrollAuth';

export default function PayrollProcessing() {
  const [activeTab, setActiveTab] = useState<'history' | 'attendance' | 'manpower'>('history');
  const [wizardStep, setWizardStep] = useState(0);
  const [payrollStatus, setPayrollStatus] = useState<'NOT_GENERATED' | 'GENERATED'>('NOT_GENERATED');

  const [employees, setEmployees] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const storedEmp = localStorage.getItem('payroll_employees');
    if (storedEmp) {
      try {
        const parsed = JSON.parse(storedEmp);
        setEmployees(parsed);
        // Initialize attendance based on employees
        setAttendance(parsed.map((emp: any) => ({
          id: emp.id,
          name: emp.name,
          position: emp.position,
          rate: emp.dailyRate,
          days: ['X', 'X', 'X', 'X', 'X', 'X', 'X']
        })));
      } catch (e) {
        console.error(e);
      }
    }

    const storedHist = localStorage.getItem('payroll_history');
    if (storedHist) {
      try {
        setHistory(JSON.parse(storedHist));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const calculateDays = (days: string[]) => {
    return days.reduce((total, day) => {
      if (day === 'X') return total + 1;
      if (day === '1/2') return total + 0.5;
      return total;
    }, 0);
  };

  const toggleDay = (empId: string, dayIndex: number) => {
    setAttendance(prev => prev.map(emp => {
      if (emp.id === empId) {
        const newDays = [...emp.days];
        const current = newDays[dayIndex];
        if (current === 'X') newDays[dayIndex] = '1/2';
        else if (current === '1/2') newDays[dayIndex] = 'A';
        else newDays[dayIndex] = 'X';
        return { ...emp, days: newDays };
      }
      return emp;
    }));
  };

  const totalGross = attendance.reduce((sum, emp) => sum + (calculateDays(emp.days) * emp.rate), 0);
  const totalEmployees = attendance.length;
  const totalDaysWorked = attendance.reduce((sum, emp) => sum + calculateDays(emp.days), 0);

  const handleFinalize = () => {
    const newRun = {
      id: `PR-${new Date().getFullYear()}-${String(history.length + 1).padStart(3, '0')}`,
      period: '2026-04-12 to 2026-04-18', // Mock period for now
      dateGenerated: new Date().toISOString().split('T')[0],
      employeesCount: totalEmployees,
      totalGross: totalGross,
      status: 'Generated'
    };
    
    const updatedHistory = [newRun, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('payroll_history', JSON.stringify(updatedHistory));
    
    setWizardStep(0);
    setPayrollStatus('GENERATED');
    setActiveTab('history');
  };

  const renderHistory = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-body)' }}>
          <h3 style={{ fontWeight: 600, color: 'var(--text-main)' }}>Payroll History</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setActiveTab('attendance')}
              className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Calendar size={14} /> Attendance
            </button>
            <button 
              onClick={() => setActiveTab('manpower')}
              disabled={payrollStatus === 'GENERATED'}
              className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: payrollStatus === 'GENERATED' ? 0.5 : 1, cursor: payrollStatus === 'GENERATED' ? 'not-allowed' : 'pointer' }}
            >
              <Users size={14} /> Manpower
            </button>
          </div>
        </div>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left', fontSize: '0.85rem', fontFamily: "'Inter', system-ui, sans-serif" }}>
          <thead style={{ background: 'var(--bg-body)' }}>
            <tr>
              <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Payroll Period</th>
              <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Date Generated</th>
              <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Employees</th>
              <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Total Gross Pay</th>
              <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No payroll history found. Start by encoding attendance.
                </td>
              </tr>
            ) : (
              history.map(run => (
                <tr key={run.id} style={{ cursor: 'pointer' }} onMouseOver={e => e.currentTarget.style.background = 'var(--bg-body)'} onMouseOut={e => e.currentTarget.style.background = 'none'}>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={16} style={{ color: 'var(--primary)' }} />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{run.period}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{run.id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>{run.dateGenerated}</td>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>{run.employeesCount}</td>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)', fontWeight: 600, color: 'var(--text-main)' }}>₱{run.totalGross.toLocaleString()}</td>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, background: '#dcfce7', color: '#166534', textTransform: 'uppercase' }}>
                      {run.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );

  const renderAttendance = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>Weekly Attendance Encoding</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Employees are auto-loaded from Employee Master Record</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setActiveTab('history')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ChevronLeft size={16} /> Back
          </button>
          <button 
            onClick={() => {
              setPayrollStatus('NOT_GENERATED');
              setActiveTab('manpower');
            }}
            disabled={attendance.length === 0}
            className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: attendance.length === 0 ? 0.5 : 1 }}
          >
            <Save size={16} /> Save & Continue
          </button>
        </div>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 12px', background: 'var(--bg-body)', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--text-muted)' }}></span> X Whole Day
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 12px', background: '#dcfce7', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: 500, color: '#166534' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e' }}></span> 1/2 Half Day
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 12px', background: '#fee2e2', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: 500, color: '#991b1b' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }}></span> A Absent
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left', fontSize: '0.85rem', fontFamily: "'Inter', system-ui, sans-serif", whiteSpace: 'nowrap' }}>
          <thead style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
            <tr>
              <th style={{ paddingBottom: '16px', paddingRight: '16px', borderBottom: '1px solid var(--border-color)' }}>No.</th>
              <th style={{ paddingBottom: '16px', paddingRight: '16px', borderBottom: '1px solid var(--border-color)' }}>Emp ID</th>
              <th style={{ paddingBottom: '16px', paddingRight: '16px', borderBottom: '1px solid var(--border-color)' }}>Name</th>
              <th style={{ paddingBottom: '16px', paddingRight: '16px', borderBottom: '1px solid var(--border-color)' }}>Rate</th>
              {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day, i) => (
                <th key={day} style={{ paddingBottom: '16px', paddingLeft: '8px', paddingRight: '8px', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>
                  <div>{day}</div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 400, color: 'var(--text-muted)' }}>Apr {12 + i}</div>
                </th>
              ))}
              <th style={{ paddingBottom: '16px', paddingLeft: '16px', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>Days</th>
              <th style={{ paddingBottom: '16px', paddingLeft: '16px', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Gross</th>
            </tr>
          </thead>
          <tbody>
            {attendance.length === 0 ? (
              <tr>
                <td colSpan={12} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No employees found. Please add employees in the Employee Master Record first.
                </td>
              </tr>
            ) : (
              attendance.map((emp, idx) => {
                const days = calculateDays(emp.days);
                const gross = days * emp.rate;
                return (
                  <tr key={emp.id}>
                    <td style={{ paddingTop: '16px', paddingBottom: '16px', paddingRight: '16px', color: 'var(--text-muted)' }}>{idx + 1}</td>
                    <td style={{ paddingTop: '16px', paddingBottom: '16px', paddingRight: '16px', color: 'var(--text-muted)' }}>{emp.id}</td>
                    <td style={{ paddingTop: '16px', paddingBottom: '16px', paddingRight: '16px', fontWeight: 600, color: 'var(--text-main)' }}>{emp.name}</td>
                    <td style={{ paddingTop: '16px', paddingBottom: '16px', paddingRight: '16px' }}>₱{emp.rate}</td>
                    {emp.days.map((val: string, i: number) => (
                      <td key={i} style={{ paddingTop: '16px', paddingBottom: '16px', paddingLeft: '4px', paddingRight: '4px' }}>
                        <div 
                          onClick={() => toggleDay(emp.id, i)}
                          style={{ 
                            width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', border: '1px solid', fontWeight: 500, margin: '0 auto', cursor: 'pointer', userSelect: 'none',
                            ...(val === 'X' ? { borderColor: 'var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-main)' } : 
                                val === '1/2' ? { borderColor: '#bbf7d0', background: '#f0fdf4', color: '#15803d' } : 
                                { borderColor: '#fecaca', background: '#fef2f2', color: '#b91c1c' })
                          }}>
                          {val}
                        </div>
                      </td>
                    ))}
                    <td style={{ paddingTop: '16px', paddingBottom: '16px', paddingLeft: '16px', textAlign: 'center', fontWeight: 600 }}>{days}</td>
                    <td style={{ paddingTop: '16px', paddingBottom: '16px', paddingLeft: '16px', textAlign: 'right', fontWeight: 600, color: 'var(--text-main)' }}>₱{gross.toLocaleString()}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );

  const renderManpower = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>Manpower Allocation</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Assign task codes to daily attendance</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setActiveTab('attendance')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ChevronLeft size={16} /> Back
          </button>
          <button 
            onClick={() => setWizardStep(1)}
            className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            Generate Payroll <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
          <div style={{ padding: '12px', background: '#eff6ff', color: '#2563eb', borderRadius: '8px' }}><DollarSign size={24} /></div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Payroll Cost</p>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>₱{totalGross.toLocaleString()}</h3>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
          <div style={{ padding: '12px', background: '#f0fdf4', color: '#16a34a', borderRadius: '8px' }}><TrendingUp size={24} /></div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Allocated Cost</p>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>₱{totalGross.toLocaleString()}</h3>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
          <div style={{ padding: '12px', background: 'var(--bg-body)', color: 'var(--text-muted)', borderRadius: '8px' }}><CheckCircle size={24} /></div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Variance</p>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>₱0.00</h3>
          </div>
        </div>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left', fontSize: '0.85rem', fontFamily: "'Inter', system-ui, sans-serif", whiteSpace: 'nowrap' }}>
          <thead style={{ color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
            <tr>
              <th style={{ paddingBottom: '16px', paddingRight: '16px', borderBottom: '1px solid var(--border-color)' }}>Employee</th>
              <th style={{ paddingBottom: '16px', paddingRight: '16px', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Est. Net Pay</th>
              {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
                <th key={day} style={{ paddingBottom: '16px', paddingLeft: '8px', paddingRight: '8px', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>{day}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {attendance.map((emp) => {
              const days = calculateDays(emp.days);
              const gross = days * emp.rate;
              return (
                <tr key={emp.id}>
                  <td style={{ paddingTop: '16px', paddingBottom: '16px', paddingRight: '16px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{emp.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{emp.id}</div>
                  </td>
                  <td style={{ paddingTop: '16px', paddingBottom: '16px', paddingRight: '16px', textAlign: 'right', fontWeight: 600, color: 'var(--primary)' }}>₱{gross.toLocaleString()}</td>
                  {emp.days.map((val: string, i: number) => (
                    <td key={i} style={{ paddingTop: '16px', paddingBottom: '16px', paddingLeft: '8px', paddingRight: '8px' }}>
                      {val !== 'A' ? (
                        <select style={{ width: '100%', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '4px', fontSize: '0.75rem', outline: 'none', background: 'var(--bg-surface)', color: 'var(--text-main)' }}>
                          <option>M</option>
                          <option>TF</option>
                          <option>E</option>
                          <option>C</option>
                          <option>F</option>
                        </select>
                      ) : (
                        <div style={{ textAlign: 'center', color: 'var(--border-color)' }}>-</div>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );

  const renderWizard = () => {
    return (
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(9, 30, 66, 0.54)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', width: '100%', maxWidth: '896px', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}
        >
          {/* Wizard Header */}
          <div style={{ background: 'var(--bg-body)', borderBottom: '1px solid var(--border-color)', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>Generate Payroll</h2>
            <button onClick={() => setWizardStep(0)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}>✕</button>
          </div>

          {/* Stepper */}
          <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: wizardStep >= 1 ? 'var(--primary)' : 'var(--text-muted)' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.85rem', background: wizardStep >= 1 ? '#eff6ff' : 'var(--bg-body)' }}>1</div>
                <span style={{ fontWeight: 500 }}>Review</span>
              </div>
              <div style={{ width: '48px', height: '1px', background: 'var(--border-color)' }}></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: wizardStep >= 2 ? 'var(--primary)' : 'var(--text-muted)' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.85rem', background: wizardStep >= 2 ? '#eff6ff' : 'var(--bg-body)' }}>2</div>
                <span style={{ fontWeight: 500 }}>Earnings & Deductions</span>
              </div>
              <div style={{ width: '48px', height: '1px', background: 'var(--border-color)' }}></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: wizardStep >= 3 ? 'var(--primary)' : 'var(--text-muted)' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.85rem', background: wizardStep >= 3 ? '#eff6ff' : 'var(--bg-body)' }}>3</div>
                <span style={{ fontWeight: 500 }}>Finalize</span>
              </div>
            </div>
          </div>

          {/* Wizard Content */}
          <div style={{ padding: '32px', flex: 1, overflowY: 'auto', background: 'var(--bg-body)' }}>
            {wizardStep === 1 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', maxWidth: '672px', margin: '0 auto' }}>
                <div className="card">
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Payroll Period</p>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-main)' }}>2026-04-12 to 2026-04-18</h3>
                </div>
                <div className="card">
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Total Employees</p>
                  <h3 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-main)' }}>{totalEmployees}</h3>
                </div>
                <div className="card">
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Total Days Worked</p>
                  <h3 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-main)' }}>{totalDaysWorked}</h3>
                </div>
                <div className="card">
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Estimated Total</p>
                  <h3 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--primary)' }}>₱{totalGross.toLocaleString()}</h3>
                </div>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left', fontSize: '0.85rem', fontFamily: "'Inter', system-ui, sans-serif" }}>
                  <thead style={{ background: 'var(--bg-body)' }}>
                    <tr>
                      <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>Employee</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', textAlign: 'right' }}>Gross Pay</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--danger)', borderBottom: '1px solid var(--border-color)', textAlign: 'right' }}>SSS</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--danger)', borderBottom: '1px solid var(--border-color)', textAlign: 'right' }}>PhilHealth</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--danger)', borderBottom: '1px solid var(--border-color)', textAlign: 'right' }}>Pag-IBIG</th>
                      <th style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', textAlign: 'right' }}>Net Pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map(emp => {
                      const days = calculateDays(emp.days);
                      const gross = days * emp.rate;
                      const pagibig = gross > 0 ? 100 : 0;
                      const net = gross - pagibig;
                      return (
                        <tr key={emp.id}>
                          <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-main)' }}>{emp.name}</td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>₱{gross.toLocaleString()}</td>
                          <td style={{ padding: '14px 16px', textAlign: 'right', color: 'var(--danger)' }}>₱0.00</td>
                          <td style={{ padding: '14px 16px', textAlign: 'right', color: 'var(--danger)' }}>₱0.00</td>
                          <td style={{ padding: '14px 16px', textAlign: 'right', color: 'var(--danger)' }}>₱{pagibig.toLocaleString()}</td>
                          <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, color: 'var(--primary)' }}>₱{net.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {wizardStep === 3 && (
              <div style={{ textAlign: 'center', maxWidth: '448px', margin: '0 auto', padding: '48px 0' }}>
                <div style={{ width: '80px', height: '80px', background: '#dcfce7', color: '#22c55e', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                  <CheckCircle size={40} />
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>Payroll Finalized!</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>The payroll record has been created and is ready for payment requisition.</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <button onClick={() => window.print()} className="btn btn-primary" style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '1rem' }}>
                    <FileText size={18} /> Print Cash Requisition Slip
                  </button>
                  <button onClick={() => window.print()} className="btn btn-secondary" style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '1rem' }}>
                    <Printer size={18} /> Print All Payslips
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Wizard Footer */}
          <div style={{ padding: '24px', borderTop: '1px solid var(--border-color)', background: 'var(--bg-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {wizardStep < 3 ? (
              <>
                <button 
                  onClick={() => wizardStep === 1 ? setWizardStep(0) : setWizardStep(wizardStep - 1)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => wizardStep === 2 ? handleFinalize() : setWizardStep(wizardStep + 1)}
                  className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  {wizardStep === 1 ? 'Review Earnings' : 'Finalize & Request Payment'} <ChevronRight size={18} />
                </button>
              </>
            ) : (
              <button 
                onClick={() => {
                  setWizardStep(0);
                  setActiveTab('history');
                }}
                className="btn btn-secondary" style={{ width: '100%' }}
              >
                Return to Payroll History
              </button>
            )}
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <PayrollAuth>
      <div>
        <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>Payroll History & Processing</h1>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage attendance, allocation, and payroll generation</div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'history' && renderHistory()}
          {activeTab === 'attendance' && renderAttendance()}
          {activeTab === 'manpower' && renderManpower()}
        </AnimatePresence>

        {wizardStep > 0 && renderWizard()}
      </div>
    </PayrollAuth>
  );
}
