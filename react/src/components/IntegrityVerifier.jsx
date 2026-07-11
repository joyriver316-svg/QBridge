import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  FileCheck, 
  ShieldCheck, 
  FileAudio,
  Search,
  ListFilter
} from 'lucide-react';

function IntegrityVerifier({ 
  isTransferring, 
  samplingStatus, 
  samplingProgress, 
  samplingSuccessRate, 
  onStartSampling, 
  viewMode 
}) {
  const [showPopup, setShowPopup] = useState(false);
  const [isDeltaRunning, setIsDeltaRunning] = useState(false);
  const [dataMatched, setDataMatched] = useState(false); 

  // Dummy target check status for current scan
  const [simulatedSampleId, setSimulatedSampleId] = useState('CALL_20260710_0152');

  const initialRows = [
    { 
      callId: 'CALL_20260710_001', 
      sourceHash: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2', 
      destHash: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2', 
      result: 'MATCH',
      note: '원본성 입증 완료 (공인인증 타임스탬프 기록)' 
    },
    { 
      callId: 'CALL_20260710_002', 
      sourceHash: '9z8y7x6w5v4u3t2s1r0q9p8o7n6m5l4k3j2i1h0g9f8e7d6c5b4a3z2y1x0w9v8u', 
      destHash: '9z8y7x6w5v4u3t2s1r0q9p8o7n6m5l4k3j2i1h0g9f8e7d6c5b4a3z2y1x0w9v8u', 
      result: 'MATCH',
      note: '원본성 입증 완료 (공인인증 타임스탬프 기록)' 
    },
  ];

  const getThirdRow = () => {
    if (dataMatched) {
      return {
        callId: 'CALL_20260710_003',
        sourceHash: '5k4j3i2h1g0f9e8d7c6b5a4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f',
        destHash: '5k4j3i2h1g0f9e8d7c6b5a4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f',
        result: 'MATCH',
        note: '델타 재전송 분기 실행 완료 및 원본성 입증 완료'
      };
    } else {
      return {
        callId: 'CALL_20260710_003',
        sourceHash: '5k4j3i2h1g0f9e8d7c6b5a4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f',
        destHash: '일치하는 파일 없음 (Hash Mismatch)',
        result: 'MISMATCH',
        note: '델타(증분) 이관 대상으로 재분기 대기'
      };
    }
  };

  const rows = [...initialRows, getThirdRow()];

  const handleRunDeltaSync = () => {
    setIsDeltaRunning(true);
    setTimeout(() => {
      setDataMatched(true);
      setIsDeltaRunning(false);
      setShowPopup(true); 
    }, 2000);
  };

  // Run dynamic sample ID changes during scanning
  React.useEffect(() => {
    if (samplingStatus === 'Scanning') {
      const interval = setInterval(() => {
        const randomNum = Math.floor(Math.random() * 90000) + 10000;
        setSimulatedSampleId(`CALL_20260710_${randomNum}`);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [samplingStatus]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* 3 KPI cards */}
      <div className="grid-cols-3">
        <div className="kpi-card info">
          <div className="kpi-label">총 대사 대상 파일</div>
          <div className="kpi-value">4억 5,000만 건</div>
          <div className="kpi-subtext">전수 1:1 SHA-256 해시 대사</div>
        </div>

        <div className="kpi-card success">
          <div className="kpi-label">무결성 검증 일치</div>
          <div className="kpi-value">
            {dataMatched ? '450,000,000' : '449,999,999'} 건
          </div>
          <div className="kpi-subtext">Source HASH === Target HASH</div>
        </div>

        <div className="kpi-card danger" style={{ borderColor: dataMatched ? 'var(--border-color)' : 'var(--color-danger)' }}>
          <div className="kpi-label">무결성 검증 실패 (누락/변조)</div>
          <div className="kpi-value" style={{ color: dataMatched ? 'var(--color-success)' : 'var(--color-danger)' }}>
            {dataMatched ? '0' : '1'} 건
          </div>
          <div className="kpi-subtext">
            {dataMatched ? '전수 검증 통과 완료' : '델타(증분) 재동기화 필요'}
          </div>
        </div>
      </div>

      {/* Grid: Left 2cols (Integrity Table) & Right 1col (Playability Sample Tester) */}
      <div className="grid-cols-3">
        
        {/* Left: Integrity control and table */}
        <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Integrity Control panel */}
          <div className="panel">
            <div className="panel-header">
              <span>무결성 제어 센터</span>
              <span>공인 해시 검증 프로토콜</span>
            </div>
            <div className="panel-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                {!dataMatched ? (
                  <span className="led-indicator" style={{ color: 'var(--color-danger)' }}>
                    <span className="led-dot red" style={{ animation: 'pulse 1s infinite alternate' }}></span>
                    <strong>[위험] 누락 데이터 1건 존재 - 검증 증빙 발급 불가</strong>
                  </span>
                ) : (
                  <span className="led-indicator" style={{ color: 'var(--color-success)' }}>
                    <span className="led-dot green"></span>
                    <strong>[정상] 무결성 검증 100% 만족 - 법적 원본성 입증 완료</strong>
                  </span>
                )}
              </div>
              
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="btn-primary btn-icon"
                  onClick={handleRunDeltaSync}
                  disabled={isDeltaRunning || dataMatched}
                  style={{ opacity: (isDeltaRunning || dataMatched) ? 0.6 : 1 }}
                >
                  <RefreshCw size={14} className={isDeltaRunning ? 'animate-spin' : ''} />
                  <span>{isDeltaRunning ? '델타 이관 재동기화 중...' : dataMatched ? '재동기화 완료' : '델타(증분) 재동기화 실행'}</span>
                </button>

                <button 
                  className="btn-success btn-icon"
                  onClick={() => setShowPopup(true)}
                  disabled={!dataMatched}
                  style={{ opacity: !dataMatched ? 0.5 : 1 }}
                >
                  <FileCheck size={14} />
                  <span>검증 증서 출력</span>
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="panel">
            <div className="panel-header">
              <span>전수 해시 대사 검증 대장</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>SHA-256 복제 알고리즘 대조</span>
            </div>
            <div className="panel-body" style={{ padding: '0' }}>
              <div className="data-table-wrapper" style={{ border: 'none' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '150px' }}>Call ID</th>
                      <th style={{ width: '220px' }}>원본 파일 해시 (SHA-256)</th>
                      <th style={{ width: '220px' }}>이관 후 파일 해시 (SHA-256)</th>
                      <th style={{ width: '90px' }}>결과</th>
                      <th>비고</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(row => (
                      <tr key={row.callId}>
                        <td style={{ fontWeight: 600, color: 'var(--text-bright)', fontFamily: 'monospace' }}>{row.callId}</td>
                        <td style={{ fontFamily: 'monospace', fontSize: '9px', color: 'var(--text-muted)' }} title={row.sourceHash}>
                          {row.sourceHash.substring(0, 24)}...
                        </td>
                        <td style={{ 
                          fontFamily: 'monospace', 
                          fontSize: '9px', 
                          color: row.destHash.includes('없음') ? 'var(--color-danger)' : 'var(--text-muted)' 
                        }} title={row.destHash}>
                          {row.destHash.substring(0, 24)}{row.destHash.length > 24 ? '...' : ''}
                        </td>
                        <td>
                          <span className={`badge ${row.result === 'MATCH' ? 'success' : 'danger'}`}>
                            {row.result === 'MATCH' ? '🟢 MATCH' : '🔴 MISMATCH'}
                          </span>
                        </td>
                        <td style={{ fontSize: '11px', color: row.result === 'MATCH' ? 'var(--text-muted)' : 'var(--color-danger)' }}>{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Right: [1. 표본 검증] 재생 가능성(Playability) 통계 표본 검사 시뮬레이터 */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FileAudio size={14} style={{ color: 'var(--color-info)' }} />
              <span>재생 가능성(Playability) 표본 검사</span>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px' }}>
            
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              * PB급 대용량 녹취는 이송 후 전체 오디오 파일이 실제로 재생(디코딩)되는지 <strong>통계적 랜덤 샘플링</strong>을 통해 검증합니다.
            </div>

            <div style={{ 
              backgroundColor: '#161720', 
              border: '1px solid var(--border-color)', 
              borderRadius: '4px', 
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                <span style={{ color: 'var(--text-muted)' }}>통계 표본 규격:</span>
                <span style={{ fontWeight: 'bold', color: 'var(--text-bright)' }}>신뢰수준 95% (1,000건 추출)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                <span style={{ color: 'var(--text-muted)' }}>허용 오차 범위:</span>
                <span style={{ fontWeight: 'bold', color: 'var(--text-bright)' }}>± 3.0% 이내</span>
              </div>
              
              {samplingStatus !== 'Idle' && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px', marginTop: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {samplingStatus === 'Scanning' ? '샘플 분석 중...' : '검증 분석 완료'}
                    </span>
                    <span style={{ color: 'var(--text-bright)', fontFamily: 'monospace' }}>
                      {simulatedSampleId}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>샘플 도달 성공률:</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--color-success)' }}>{samplingSuccessRate}%</span>
                  </div>
                  <div className="progress-bar-container" style={{ height: '6px' }}>
                    <div 
                      className={`progress-bar-fill ${samplingStatus === 'Done' ? 'success' : ''}`}
                      style={{ width: `${samplingProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            <button 
              className="btn-primary btn-icon" 
              style={{ width: '100%', justifyContent: 'center', height: '32px' }}
              onClick={onStartSampling}
              disabled={samplingStatus === 'Scanning'}
              title="랜덤 표본 파일 자동 디코딩 테스트 가동"
            >
              <RefreshCw size={14} className={samplingStatus === 'Scanning' ? 'animate-spin' : ''} />
              <span>
                {samplingStatus === 'Idle' && '통계적 표본 검사 가동'}
                {samplingStatus === 'Scanning' && '표본 디코딩 스캔 중...'}
                {samplingStatus === 'Done' && '표본 검사 완료 (재실행)'}
              </span>
            </button>

            {samplingStatus === 'Done' && (
              <div style={{ 
                border: '1px solid var(--color-success)', 
                backgroundColor: 'rgba(16, 185, 129, 0.05)', 
                borderRadius: '4px',
                padding: '10px', 
                fontSize: '11px',
                color: 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <ShieldCheck size={18} style={{ color: 'var(--color-success)' }} />
                <div>
                  <strong style={{ color: 'var(--text-bright)' }}>표본 디코딩 검증 통과 (100%)</strong>
                  <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    추출 샘플 1,000건의 정상 헤더 재생성 및 통화음 음질 측정 완료.
                  </span>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* POPUP Modal (Verification Popup) */}
      {showPopup && (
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
            <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={16} style={{ color: dataMatched ? 'var(--color-success)' : 'var(--color-danger)' }} />
                <span>무결성 검증 대사 피드백</span>
              </span>
              <button 
                onClick={() => setShowPopup(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '14px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <div className="panel-body" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', textAlign: 'center' }}>
              
              {dataMatched ? (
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
                    <CheckCircle2 size={36} />
                  </div>
                  <div>
                    <h3 style={{ color: 'var(--text-bright)', marginBottom: '8px' }}>무결성 검증 100% 합격</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                      총 450,000,000건의 녹취 데이터 원본 해시와 이관지 해시가 완벽히 1:1 대사 일치함을 달성하였습니다. 누락 및 임의 변조 데이터가 0건임을 확인합니다.
                    </p>
                  </div>
                  <button 
                    className="btn-success" 
                    onClick={() => setShowPopup(false)}
                    style={{ width: '100%', padding: '8px', fontWeight: 'bold' }}
                  >
                    법적 원본성 증명서 발급 및 종료
                  </button>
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
                    <h3 style={{ color: 'var(--text-bright)', marginBottom: '8px' }}>검증 실패 (1건 불일치 감지)</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                      현재 이관 데이터 중 1건의 해시 정보가 누락(MISMATCH)되어 검증에 실패했습니다. 대사 보고서를 완성하려면 먼저 델타 재전송 분기 처리를 수행하십시오.
                    </p>
                  </div>
                  <button 
                    className="btn-danger" 
                    onClick={() => setShowPopup(false)}
                    style={{ width: '100%', padding: '8px', fontWeight: 'bold' }}
                  >
                    닫기
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0% { opacity: 0.6; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default IntegrityVerifier;
