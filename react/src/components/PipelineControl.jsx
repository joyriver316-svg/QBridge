import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  RefreshCw, 
  ChevronsRight, 
  Lock, 
  Unlock, 
  Share2,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  Terminal
} from 'lucide-react';

function PipelineControl({ 
  node3State, 
  node4State, 
  isTransferring, 
  onResume, 
  onPause, 
  onStart,
  isFreezeActive,
  onToggleFreeze,
  isDualWriteActive,
  onToggleDualWrite,
  viewMode,
  securityLogs
}) {
  const [showRollbackModal, setShowRollbackModal] = useState(false);
  const [rollbackSuccess, setRollbackSuccess] = useState(false);

  const renderEngineMap = (status) => {
    const isRunning = status === 'Running';
    const isResuming = status === 'Resuming';

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px' }}>
        <div style={{
          padding: '2px 6px',
          borderRadius: '3px',
          backgroundColor: isRunning ? 'rgba(16, 185, 129, 0.15)' : isResuming ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          color: isRunning ? '#10b981' : isResuming ? '#f59e0b' : '#ef4444',
          border: `1px solid ${isRunning ? 'rgba(16, 185, 129, 0.3)' : isResuming ? 'rgba(245, 158, 11, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          display: 'flex',
          alignItems: 'center',
          gap: '2px'
        }}>
          {isRunning ? <Unlock size={10} /> : <Lock size={10} />}
          <span>복호화</span>
        </div>
        <ChevronsRight size={10} style={{ color: 'var(--text-muted)' }} />
        <div style={{
          padding: '2px 6px',
          borderRadius: '3px',
          backgroundColor: isRunning ? 'rgba(16, 185, 129, 0.15)' : isResuming ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          color: isRunning ? '#10b981' : isResuming ? '#f59e0b' : '#ef4444',
          border: `1px solid ${isRunning ? 'rgba(16, 185, 129, 0.3)' : isResuming ? 'rgba(245, 158, 11, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          display: 'flex',
          alignItems: 'center',
          gap: '2px'
        }}>
          <Lock size={10} />
          <span>재암호화</span>
        </div>
        <ChevronsRight size={10} style={{ color: 'var(--text-muted)' }} />
        <div style={{
          padding: '2px 6px',
          borderRadius: '3px',
          backgroundColor: isRunning ? 'rgba(16, 185, 129, 0.15)' : isResuming ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          color: isRunning ? '#10b981' : isResuming ? '#f59e0b' : '#ef4444',
          border: `1px solid ${isRunning ? 'rgba(16, 185, 129, 0.3)' : isResuming ? 'rgba(245, 158, 11, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          display: 'flex',
          alignItems: 'center',
          gap: '2px'
        }}>
          <Share2 size={10} />
          <span>전송</span>
        </div>
      </div>
    );
  };

  const handleRollbackConfirm = () => {
    setRollbackSuccess(true);
    setTimeout(() => {
      setRollbackSuccess(false);
      setShowRollbackModal(false);
    }, 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* Control Panel (Base) */}
      <div className="panel">
        <div className="panel-header">
          <span>이송 제어 지휘 패널</span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>스레드 수평 확장 모드 활성화</span>
        </div>
        <div className="panel-body" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button 
            className="btn-primary btn-icon" 
            onClick={onStart}
            disabled={isTransferring}
            style={{ opacity: isTransferring ? 0.6 : 1 }}
          >
            <Play size={14} />
            <span>이관 시작</span>
          </button>
          
          <button 
            className="btn-danger btn-icon" 
            onClick={onPause}
            disabled={!isTransferring}
            style={{ opacity: !isTransferring ? 0.6 : 1 }}
          >
            <Pause size={14} />
            <span>일시 정지</span>
          </button>
          
          <button 
            className="btn-success btn-icon" 
            onClick={onResume}
            disabled={isTransferring && node3State.status === 'Running'}
            style={{ 
              opacity: (isTransferring && node3State.status === 'Running') ? 0.6 : 1,
              animation: node3State.status === 'Resuming' ? 'pulse-button 1.5s infinite alternate' : 'none'
            }}
          >
            <RefreshCw size={14} />
            <span>이어 쓰기 (Resume)</span>
          </button>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '20px', fontSize: '12px' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>총 활성 스레드: </span>
              <span style={{ fontWeight: 'bold', color: 'var(--text-bright)' }}>
                {(isTransferring ? (256 + node3State.threads) : 256)} / 512 Threads
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>암호화 알고리즘: </span>
              <span style={{ fontWeight: 'bold', color: 'var(--color-info)' }}>AES-GCM 256bit</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: 1) Node Table & 2) Cutover Control / Secure Terminal */}
      <div className="grid-cols-3">
        {/* Left 2 cols: Node Monitoring Grid */}
        <div className="panel" style={{ gridColumn: 'span 2' }}>
          <div className="panel-header">
            <span>수평 확장 분산 노드 모니터링 그리드 (스레드 레벨)</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>엔진 맵 실시간 갱신</span>
          </div>
          <div className="panel-body" style={{ padding: '0' }}>
            <div className="data-table-wrapper" style={{ border: 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>노드 ID</th>
                    <th>활성 스레드 수</th>
                    <th>현재 처리 중인 체크포인트 (Block ID)</th>
                    <th>가동 엔진 맵 Status</th>
                    <th>현재 상태</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--text-bright)' }}>NODE-01</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '50px' }}>128 / 128</span>
                        <div className="progress-bar-container" style={{ width: '60px', height: '6px' }}>
                          <div className="progress-bar-fill success" style={{ width: '100%' }}></div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--color-info)' }}>#BLK-20260710-0045</td>
                    <td>{renderEngineMap('Running')}</td>
                    <td>
                      <div className="led-indicator">
                        <span className="led-dot green"></span>
                        <span className="badge success" style={{ fontSize: '9px' }}>Running</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--text-bright)' }}>NODE-02</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '50px' }}>128 / 128</span>
                        <div className="progress-bar-container" style={{ width: '60px', height: '6px' }}>
                          <div className="progress-bar-fill success" style={{ width: '100%' }}></div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--color-info)' }}>#BLK-20260710-0129</td>
                    <td>{renderEngineMap('Running')}</td>
                    <td>
                      <div className="led-indicator">
                        <span className="led-dot green"></span>
                        <span className="badge success" style={{ fontSize: '9px' }}>Running</span>
                      </div>
                    </td>
                  </tr>
                  <tr style={{ backgroundColor: node3State.status === 'Resuming' ? 'rgba(245, 158, 11, 0.03)' : 'transparent' }}>
                    <td style={{ fontWeight: 600, color: 'var(--text-bright)' }}>NODE-03</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '50px' }}>{node3State.threads} / 128</span>
                        <div className="progress-bar-container" style={{ width: '60px', height: '6px' }}>
                          <div 
                            className={`progress-bar-fill ${node3State.status === 'Running' ? 'success' : ''}`}
                            style={{ 
                              width: `${(node3State.threads / 128) * 100}%`,
                              backgroundColor: node3State.status === 'Resuming' ? 'var(--color-warning)' : undefined
                            }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: node3State.status === 'Running' ? 'var(--color-info)' : 'var(--color-warning)' }}>
                      {node3State.checkpoint}
                    </td>
                    <td>{renderEngineMap(node3State.status)}</td>
                    <td>
                      <div className="led-indicator">
                        <span className={`led-dot ${node3State.status === 'Running' ? 'green' : 'yellow'}`}></span>
                        <span className={`badge ${node3State.status === 'Running' ? 'success' : 'warning'}`} style={{ fontSize: '9px' }}>
                          {node3State.status}
                        </span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--text-bright)' }}>NODE-04</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '50px' }}>{node4State.threads} / 128</span>
                        <div className="progress-bar-container" style={{ width: '60px', height: '6px' }}>
                          <div className="progress-bar-fill" style={{ width: '0%', backgroundColor: 'var(--color-danger)' }}></div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--color-danger)' }}>{node4State.checkpoint}</td>
                    <td>{renderEngineMap(node4State.status)}</td>
                    <td>
                      <div className="led-indicator">
                        <span className="led-dot red"></span>
                        <span className="badge danger" style={{ fontSize: '9px' }}>Paused</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 col: [3. 컷오버/롤백] 컷오버 통제실 위젯 */}
        <div className="panel">
          <div className="panel-header">
            <span>델타 동기화 및 컷오버 통제실</span>
            {isFreezeActive && <span className="badge danger">Freeze ACTIVE</span>}
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px' }}>
            
            {/* Freeze Switch */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ display: 'block', fontWeight: 600, color: 'var(--text-bright)' }}>구시스템 Write Freeze</span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>활성 시 델타 동기화 속도 3배 가속</span>
              </div>
              <label className="switch-control">
                <input 
                  type="checkbox" 
                  checked={isFreezeActive} 
                  onChange={onToggleFreeze} 
                />
                <span className="switch-slider"></span>
              </label>
            </div>

            {/* Dual Write Switch */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ display: 'block', fontWeight: 600, color: 'var(--text-bright)' }}>신구 이중기록 (Dual-Write)</span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>정적 전환 전 실시간 양방향 유입</span>
              </div>
              <label className="switch-control">
                <input 
                  type="checkbox" 
                  checked={isDualWriteActive} 
                  onChange={onToggleDualWrite} 
                />
                <span className="switch-slider"></span>
              </label>
            </div>

            {/* Rollback Trigger Button */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <button 
                className="btn-danger btn-icon" 
                style={{ width: '100%', justifyContent: 'center', height: '32px' }}
                onClick={() => setShowRollbackModal(true)}
              >
                <RotateCcw size={14} />
                <span>비상 이관 롤백 (Rollback)</span>
              </button>
              <span style={{ display: 'block', fontSize: '9px', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'center' }}>
                * 클릭 시 모든 전송 노드가 체크포인트로 즉각 복원됩니다.
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* [4. 암호화 보안] Engineer 전용 대형 복호화 Enclave 실시간 보안 터미널 */}
      {viewMode === 'engineer' && (
        <div className="panel" style={{ animation: 'fadeIn 0.3s ease' }}>
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Terminal size={14} style={{ color: 'var(--color-danger)' }} />
              <span>[보안 통제] 메모리 내 복호화 구간 평문 보호 감사 로깅</span>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={12} />
              <span>AES-NI CPU 가속화 수평 확장 활성화</span>
            </span>
          </div>
          <div className="panel-body" style={{ padding: '0' }}>
            <div className="terminal-view">
              <div className="terminal-header">
                <div className="terminal-dots">
                  <span className="terminal-dot red"></span>
                  <span className="terminal-dot yellow"></span>
                  <span className="terminal-dot green"></span>
                </div>
                <span>root@qbridge-enclave-node:~</span>
                <span>SECURE MODE</span>
              </div>
              <div className="terminal-body">
                {securityLogs.slice(-10).map((log, index) => (
                  <div key={index} className="terminal-row">
                    <span className="terminal-time">[{log.time}]</span>
                    <span style={{ 
                      color: log.text.includes('AUDIT') ? '#ffbc00' : 
                             log.text.includes('SHRED') ? '#ff5f56' : '#00ff66'
                    }}>
                      {log.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Rollback Modal */}
      {showRollbackModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 2000
        }}>
          <div className="panel" style={{ width: '420px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
            <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-danger)' }}>
                <AlertTriangle size={16} />
                <span>비상 롤백(Rollback) 가동 선언</span>
              </span>
            </div>
            <div className="panel-body" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', textAlign: 'center' }}>
              
              {rollbackSuccess ? (
                <>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-success)',
                    border: '2px solid var(--color-success)'
                  }}>
                    <ShieldCheck size={36} />
                  </div>
                  <div>
                    <h3 style={{ color: 'var(--text-bright)', marginBottom: '8px' }}>롤백 시나리오 정상 가동</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                      모든 노드 가동이 즉시 정지되었으며, 신구 스토리지 체크포인트 블록이 롤백 지점으로 정상 초기화되었습니다. 안전하게 구시스템 전환을 롤백했습니다.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-danger)',
                    border: '2px solid var(--color-danger)'
                  }}>
                    <AlertTriangle size={36} />
                  </div>
                  <div>
                    <h3 style={{ color: 'var(--text-bright)', marginBottom: '8px' }}>롤백 경고: 데이터 정합성 주의</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                      롤백 실행 시 이미 이송된 데이터와 메타데이터가 체크포인트 시점으로 환원되며 신시스템 적재 파일이 물리적으로 차단됩니다. 계속하시겠습니까?
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                    <button 
                      className="btn-danger" 
                      onClick={handleRollbackConfirm}
                      style={{ flex: 1, padding: '8px', fontWeight: 'bold' }}
                    >
                      예, 롤백 실행
                    </button>
                    <button 
                      onClick={() => setShowRollbackModal(false)}
                      style={{ flex: 1, padding: '8px', fontWeight: 'bold', backgroundColor: '#5f627d', border: 'none' }}
                    >
                      취소
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default PipelineControl;
