import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  ShieldAlert, 
  CheckCircle, 
  Menu, 
  ChevronLeft, 
  ChevronRight, 
  Clock,
  Database,
  Cpu,
  Lock,
  Unlock,
  Eye,
  AlertOctagon
} from 'lucide-react';
import Overview from './components/Overview';
import PipelineControl from './components/PipelineControl';
import QuarantineManager from './components/QuarantineManager';
import IntegrityVerifier from './components/IntegrityVerifier';

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [systemTime, setSystemTime] = useState(new Date().toLocaleTimeString());

  // Role-based View Toggle State
  const [viewMode, setViewMode] = useState('engineer'); // 'executive' or 'engineer'

  // Global Simulation State
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferProgress, setTransferProgress] = useState(34.5);
  const [bandwidth, setBandwidth] = useState(24.5);
  const [cpuUsage, setCpuUsage] = useState(48.2);
  const [transferredBytes, setTransferredBytes] = useState(424.3);
  const [transferredFiles, setTransferredFiles] = useState(155250000); 

  // New Simulation States (Advanced Metrics)
  const [accumulatedCost, setAccumulatedCost] = useState(1420.50); // $ USD
  const [etaMinutes, setEtaMinutes] = useState(815); // 815 minutes left initially

  // Node Simulation States
  const [node3State, setNode3State] = useState({
    status: 'Resuming',
    threads: 64,
    checkpoint: '#BLK-20260710-0082 (재시작 지점)',
  });
  
  const [node4State, setNode4State] = useState({
    status: 'Paused',
    threads: 0,
    checkpoint: '#BLK-20260710-0511 (키 오류 감지)',
  });

  // Cutover Switch States
  const [isFreezeActive, setIsFreezeActive] = useState(false);
  const [isDualWriteActive, setIsDualWriteActive] = useState(false);

  // Decryption Zone Security Logs State
  const [securityLogs, setSecurityLogs] = useState([
    { time: '18:31:00', text: '[AUDIT] SYSTEM: Decryption Enclave initialized successfully.' },
    { time: '18:31:05', text: '[SECURE] KMS: AES-GCM 256bit master key rotation confirmed.' },
    { time: '18:31:10', text: '[SHRED] GC: Non-persistent memory buffers verified empty.' }
  ]);

  // Playability Sampling Verification States
  const [samplingStatus, setSamplingStatus] = useState('Idle'); // 'Idle' | 'Scanning' | 'Done'
  const [samplingProgress, setSamplingProgress] = useState(0);
  const [samplingSuccessRate, setSamplingSuccessRate] = useState(0);

  // Quarantine Data State
  const [quarantineList, setQuarantineList] = useState([
    { id: 'Q-00812', filename: 'REC_20240501_0921.mp3', type: '0바이트 파일', policy: 'P-DEL (폐기 대상)', log: '통화 연결 즉시 끊김 건, 로그 기록 후 이관 제외 처리' },
    { id: 'Q-00813', filename: 'REC_20240501_1014.wav', type: '복호화 실패', policy: 'P-RETRY (재처리)', log: '구형 마스터 키 매핑 오류 확인, 키 갱신 후 재작업 예정' },
    { id: 'Q-00814', filename: 'REC_20240502_1102.mp3', type: 'Orphan 파일', policy: 'P-HOLD (보류)', log: '녹취 파일은 존재하나 DB 메타데이터 유실, 법무팀 확인 중' }
  ]);

  // Simulation Interval Ref
  const intervalRef = useRef(null);
  const logIntervalRef = useRef(null);

  // System Time Updater
  useEffect(() => {
    const timer = setInterval(() => {
      setSystemTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Decryption Security Log Generator (always running in the background)
  useEffect(() => {
    const logTemplates = [
      () => `[SECURE] NODE-0${Math.floor(Math.random()*3)+1}: Decrypted block #BLK-20260710-0${Math.floor(Math.random()*900)+100} inside RAM Enclave.`,
      () => `[SHRED] GC-DAEMON: Plaintext scrubbed. 0 bytes left in virtual segment.`,
      () => `[AUDIT] SEC-KERNEL: Access verified for execution thread ${Math.floor(Math.random()*9000)+1000}.`,
      () => `[POLICY] ENCRYPTOR: New cipher block linked. Integrity hash verified.`
    ];

    logIntervalRef.current = setInterval(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      const template = logTemplates[Math.floor(Math.random() * logTemplates.length)];
      
      setSecurityLogs(prev => {
        const next = [...prev, { time: timeStr, text: template() }];
        // Keep last 30 logs
        return next.slice(-30);
      });
    }, 1500);

    return () => clearInterval(logIntervalRef.current);
  }, []);

  // Pipeline Transfer Simulator Effect
  useEffect(() => {
    if (isTransferring) {
      setNode3State({
        status: 'Running',
        threads: 128,
        checkpoint: '#BLK-20260710-0083'
      });
      
      const speedMultiplier = isFreezeActive ? 3 : 1; // Freeze 활성화 시 3배 이송

      intervalRef.current = setInterval(() => {
        setTransferProgress(prev => {
          if (prev >= 100) {
            setIsTransferring(false);
            return 100;
          }
          const nextProgress = prev + (0.05 * speedMultiplier); 
          
          setTransferredBytes(parseFloat((1200 * (nextProgress / 100)).toFixed(1)));
          setTransferredFiles(Math.floor(450000000 * (nextProgress / 100)));
          
          return parseFloat(nextProgress.toFixed(2));
        });

        // Fluctuating stats
        setBandwidth(() => {
          const base = isFreezeActive ? 68.2 : 24.5; // Freeze 시 대역폭 증폭
          return parseFloat((base + (Math.random() * 4 - 2)).toFixed(1));
        });
        
        setCpuUsage(() => {
          const base = isFreezeActive ? 85.0 : 48.2;
          return parseFloat((base + (Math.random() * 10 - 5)).toFixed(1));
        });

        // ETA drops as data transfers
        setEtaMinutes(prev => {
          const reduction = isFreezeActive ? 3 : 1;
          return prev > 10 ? prev - reduction : 10;
        });

        // Accumulated Cost increases
        setAccumulatedCost(prev => parseFloat((prev + 0.08).toFixed(2)));

        // Advance checkpoints
        setNode3State(prev => {
          const currentNum = parseInt(prev.checkpoint.split('-')[2]);
          return {
            ...prev,
            checkpoint: `#BLK-20260710-0${currentNum + 1}`
          };
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setBandwidth(0.0);
      setCpuUsage(12.4); 
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isTransferring, isFreezeActive]);

  // Actions
  const handleResumePipeline = () => {
    setIsTransferring(true);
  };

  const handlePausePipeline = () => {
    setIsTransferring(false);
    setNode3State(prev => ({
      ...prev,
      status: 'Paused',
      threads: 0
    }));
  };

  const handleStartPipeline = () => {
    setIsTransferring(true);
  };

  const handleUpdateQuarantineLog = (id, newLog) => {
    setQuarantineList(prev => prev.map(item => 
      item.id === id ? { ...item, log: newLog } : item
    ));
  };

  // Playability Sampling simulation handler
  const handleStartSamplingTest = () => {
    setSamplingStatus('Scanning');
    setSamplingProgress(0);
    setSamplingSuccessRate(0);

    let progressVal = 0;
    const interval = setInterval(() => {
      progressVal += 10;
      setSamplingProgress(progressVal);
      
      // Simulate success rate building up
      setSamplingSuccessRate(() => {
        if (progressVal < 100) return parseFloat((95 + Math.random() * 5).toFixed(1));
        return 100; // Final rate: 100% pass
      });

      if (progressVal >= 100) {
        clearInterval(interval);
        setSamplingStatus('Done');
      }
    }, 300);
  };

  return (
    <div className="app-container">
      {/* LNB Sidebar */}
      <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <div>
          <div className="sidebar-header">
            {!isSidebarCollapsed && (
              <span className="sidebar-logo">
                <span style={{ color: 'var(--color-primary)' }}>Q</span>Bridge PB
              </span>
            )}
            {isSidebarCollapsed && (
              <span className="sidebar-logo" style={{ color: 'var(--color-primary)' }}>QB</span>
            )}
            <button 
              className="sidebar-toggle" 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              title={isSidebarCollapsed ? "메뉴 확장" : "메뉴 축소"}
            >
              {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>
          
          <ul className="sidebar-menu">
            <li 
              className={`menu-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={18} />
              {!isSidebarCollapsed && <span className="menu-label">통합 이관 대시보드</span>}
            </li>
            <li 
              className={`menu-item ${activeTab === 'pipeline' ? 'active' : ''}`}
              onClick={() => setActiveTab('pipeline')}
            >
              <Activity size={18} />
              {!isSidebarCollapsed && <span className="menu-label">이송 파이프라인 제어</span>}
            </li>
            <li 
              className={`menu-item ${activeTab === 'quarantine' ? 'active' : ''}`}
              onClick={() => setActiveTab('quarantine')}
            >
              <ShieldAlert size={18} />
              {!isSidebarCollapsed && <span className="menu-label">데이터 격리 수용소</span>}
            </li>
            <li 
              className={`menu-item ${activeTab === 'integrity' ? 'active' : ''}`}
              onClick={() => setActiveTab('integrity')}
            >
              <CheckCircle size={18} />
              {!isSidebarCollapsed && <span className="menu-label">무결성 검증 센터</span>}
            </li>
          </ul>
        </div>

        {/* [4. 암호화 보안] Decryption Zone Security Logs - LNB Embedded */}
        {!isSidebarCollapsed && (
          <div style={{ padding: '8px 12px', borderTop: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', fontWeight: 600, color: 'var(--color-danger)', marginBottom: '6px' }}>
              <Lock size={12} />
              <span>실시간 복호화 RAM Enclave 감시</span>
            </div>
            <div style={{ 
              backgroundColor: '#0a0a0e', 
              border: '1px solid var(--border-color)', 
              borderRadius: '3px', 
              padding: '6px', 
              fontSize: '9px',
              fontFamily: 'monospace',
              color: '#10b981',
              height: '110px',
              overflowY: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              {securityLogs.slice(-5).map((log, index) => (
                <div key={index} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  <span style={{ color: '#666' }}>{log.time}</span> {log.text}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="sidebar-footer">
          {!isSidebarCollapsed ? (
            <div>
              <div style={{ fontWeight: 600 }}>Antigravity Engine v2.0</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>Secure Enclave Enabled</div>
            </div>
          ) : (
            <span style={{ fontSize: '10px', fontWeight: 600 }}>v2.0</span>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-wrapper">
        {/* Top Bar with Role Switcher */}
        <header className="top-bar">
          <div className="top-bar-title">
            {activeTab === 'overview' && '통합 이관 대시보드 (Overview)'}
            {activeTab === 'pipeline' && '이송 파이프라인 제어실 (Pipeline Control)'}
            {activeTab === 'quarantine' && '데이터 격리 수용소 (Quarantine Manager)'}
            {activeTab === 'integrity' && '무결성 검증 센터 (Integrity Verifier)'}
          </div>
          
          <div className="top-bar-actions">
            {/* [6. 역할별 뷰 토글] Executive vs Engineer Switch */}
            <div className="view-toggle-container">
              <button 
                className={`view-toggle-btn ${viewMode === 'executive' ? 'active' : ''}`}
                onClick={() => setViewMode('executive')}
              >
                Executive View
              </button>
              <button 
                className={`view-toggle-btn ${viewMode === 'engineer' ? 'active' : ''}`}
                onClick={() => setViewMode('engineer')}
              >
                Engineer View
              </button>
              <div className={`view-toggle-slider ${viewMode === 'engineer' ? 'right' : ''}`}></div>
            </div>

            <div className="system-status-indicator">
              <Clock size={12} />
              <span>{systemTime}</span>
            </div>
            
            <div className="system-status-indicator">
              <span className={`led-dot ${isTransferring ? 'green' : 'yellow'}`}></span>
              <span>{isTransferring ? 'RUNNING' : 'STANDBY'}</span>
            </div>
          </div>
        </header>

        {/* Content Pane */}
        <main className="content-pane">
          {activeTab === 'overview' && (
            <Overview 
              progress={transferProgress}
              bandwidth={bandwidth}
              cpuUsage={cpuUsage}
              transferredBytes={transferredBytes}
              transferredFiles={transferredFiles}
              isTransferring={isTransferring}
              viewMode={viewMode}
              cost={accumulatedCost}
              eta={etaMinutes}
              isFreezeActive={isFreezeActive}
            />
          )}
          {activeTab === 'pipeline' && (
            <PipelineControl 
              node3State={node3State}
              node4State={node4State}
              isTransferring={isTransferring}
              onResume={handleResumePipeline}
              onPause={handlePausePipeline}
              onStart={handleStartPipeline}
              isFreezeActive={isFreezeActive}
              onToggleFreeze={() => setIsFreezeActive(!isFreezeActive)}
              isDualWriteActive={isDualWriteActive}
              onToggleDualWrite={() => setIsDualWriteActive(!isDualWriteActive)}
              viewMode={viewMode}
              securityLogs={securityLogs}
            />
          )}
          {activeTab === 'quarantine' && (
            <QuarantineManager 
              list={quarantineList}
              onUpdateLog={handleUpdateQuarantineLog}
              viewMode={viewMode}
            />
          )}
          {activeTab === 'integrity' && (
            <IntegrityVerifier 
              isTransferring={isTransferring}
              samplingStatus={samplingStatus}
              samplingProgress={samplingProgress}
              samplingSuccessRate={samplingSuccessRate}
              onStartSampling={handleStartSamplingTest}
              viewMode={viewMode}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
