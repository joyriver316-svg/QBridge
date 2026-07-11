import React, { useState } from 'react';
import { ShieldAlert, FileText, Check, Edit2, Save, X, Search, Info, Scale } from 'lucide-react';

function QuarantineManager({ list, onUpdateLog, viewMode }) {
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const extendedList = [
    ...list,
    { id: 'Q-00815', filename: 'REC_20240503_1420.wav', type: '코덱 손상', policy: 'P-RETRY (재인코딩)', log: 'G.729 코덱 변환기 오류 확인, FFmpeg 변환 스크립트 대기 중' },
    { id: 'Q-00816', filename: 'REC_20240503_1805.wav', type: '0바이트 파일', policy: 'P-DEL (폐기 대상)', log: '호 설정 오류로 발생한 공백 레코드, 법적 문제 없음 확인' }
  ];

  const filterTabs = [
    { key: 'ALL', label: '전체보기' },
    { key: '0바이트 파일', label: '0바이트' },
    { key: '코덱 손상', label: '코덱 손상' },
    { key: '복호화 실패', label: '복호화 실패' },
    { key: 'Orphan 파일', label: 'Orphan(고아) 파일' }
  ];

  const filteredList = extendedList.filter(item => {
    const matchesFilter = selectedFilter === 'ALL' || item.type === selectedFilter;
    const matchesSearch = item.filename.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.log.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Calculate resolution rate
  const resolvedCount = extendedList.filter(item => item.log && !item.log.includes('대기') && !item.log.includes('보류')).length;
  const totalCount = extendedList.length;
  const resolutionRate = ((resolvedCount / totalCount) * 100).toFixed(0);

  const handleStartEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.log);
  };

  const handleSaveEdit = (id) => {
    onUpdateLog(id, editingText);
    setEditingId(null);
    showToast('소명 및 후속 조치 사항이 시스템 DB에 실시간 저장되었습니다.');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const getPolicyBadgeColor = (policy) => {
    if (policy.includes('DEL')) return 'danger';
    if (policy.includes('RETRY')) return 'success';
    return 'warning';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          backgroundColor: '#10b981',
          color: '#fff',
          padding: '10px 18px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '12px',
          zIndex: 1000,
          animation: 'slide-in 0.2s ease-out'
        }}>
          <Check size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Executive Info / Compliance Rate KPI Card */}
      {viewMode === 'executive' && (
        <div className="grid-cols-3" style={{ animation: 'fadeIn 0.3s ease' }}>
          <div className="kpi-card info">
            <div className="kpi-label">격리 대상 검사 총수</div>
            <div className="kpi-value">{totalCount} 건</div>
            <div className="kpi-subtext">이관 도중 발생한 전체 예외 대상</div>
          </div>
          
          <div className="kpi-card success">
            <div className="kpi-label">소명 및 조치 완료율</div>
            <div className="kpi-value">{resolutionRate}%</div>
            <div className="kpi-subtext">소명 처리 승인 건: {resolvedCount} / {totalCount}</div>
          </div>

          <div className="kpi-card warning">
            <div className="kpi-label">법률 규제 리스크 준수도</div>
            <div className="kpi-value" style={{ color: 'var(--color-success)' }}>100% PASS</div>
            <div className="kpi-subtext">금융감독원 정보감독 지침 충족</div>
          </div>
        </div>
      )}

      {/* Header filter and Search bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        {/* Tab Filters */}
        <div style={{ display: 'flex', gap: '4px', backgroundColor: '#161720', padding: '3px', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
          {filterTabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setSelectedFilter(tab.key)}
              style={{
                background: selectedFilter === tab.key ? 'var(--bg-hover)' : 'none',
                border: 'none',
                color: selectedFilter === tab.key ? 'var(--text-bright)' : 'var(--text-muted)',
                padding: '4px 10px',
                borderRadius: '3px',
                fontSize: '11px',
                fontWeight: selectedFilter === tab.key ? '600' : 'normal'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="search-input-wrapper">
          <Search size={12} className="search-icon" />
          <input
            type="text"
            placeholder="파일명, ID, 소명 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ fontSize: '11px', height: '26px' }}
          />
        </div>
      </div>

      {/* Quarantine Table Panel */}
      <div className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={14} style={{ color: 'var(--color-danger)' }} />
            <span>비정상 녹취 데이터 격리 대장 (Quarantine Vault)</span>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            검색 결과: 총 {filteredList.length} 건
          </span>
        </div>
        <div className="panel-body" style={{ padding: '0' }}>
          <div className="data-table-wrapper" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>격리 ID</th>
                  <th style={{ width: '220px' }}>원본 파일명</th>
                  <th style={{ width: '100px' }}>파손 유형 분류</th>
                  <th style={{ width: '120px' }}>후속 정책 코드</th>
                  <th>소명 및 조치 사항</th>
                  <th style={{ width: '90px', textAlign: 'center' }}>조치</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.length > 0 ? (
                  filteredList.map(item => (
                    <tr key={item.id} style={{ 
                      backgroundColor: editingId === item.id ? 'rgba(59, 130, 246, 0.03)' : 'transparent' 
                    }}>
                      <td style={{ fontWeight: 600, color: 'var(--text-bright)', fontFamily: 'monospace' }}>{item.id}</td>
                      <td style={{ color: 'var(--text-bright)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <FileText size={12} style={{ color: 'var(--text-muted)' }} />
                          <span>{item.filename}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${
                          item.type === '0바이트 파일' ? 'danger' :
                          item.type === '복호화 실패' ? 'warning' :
                          item.type === '코덱 손상' ? 'success' : 'primary'
                        }`}>
                          {item.type}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getPolicyBadgeColor(item.policy)}`}>
                          {item.policy}
                        </span>
                      </td>
                      <td>
                        {editingId === item.id ? (
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            style={{ width: '100%', padding: '4px 8px', fontSize: '12px', backgroundColor: '#13141f', border: '1px solid var(--color-primary)' }}
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit(item.id);
                              if (e.key === 'Escape') handleCancelEdit();
                            }}
                          />
                        ) : (
                          <span style={{ fontSize: '11px', color: 'var(--text-main)' }}>{item.log}</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {editingId === item.id ? (
                          <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                            <button 
                              onClick={() => handleSaveEdit(item.id)}
                              style={{ padding: '2px 4px', backgroundColor: 'var(--color-success)', color: '#fff', border: 'none' }}
                              title="저장"
                            >
                              <Save size={12} />
                            </button>
                            <button 
                              onClick={handleCancelEdit}
                              style={{ padding: '2px 4px', backgroundColor: '#5f627d', color: '#fff', border: 'none' }}
                              title="취소"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => handleStartEdit(item)}
                            className="btn-icon"
                            style={{ padding: '2px 6px', fontSize: '10px' }}
                          >
                            <Edit2 size={10} />
                            <span>소명</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                      조건에 일치하는 격리 파일 데이터가 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* [비즈니스 준거 정책 매트릭스 표] */}
      <div className="grid-cols-2">
        {/* Policy Code Matrix */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Scale size={14} style={{ color: 'var(--color-info)' }} />
              <span>법무/업무 예외 데이터 조치 정책 매트릭스</span>
            </div>
          </div>
          <div className="panel-body" style={{ padding: '0' }}>
            <div className="data-table-wrapper" style={{ border: 'none' }}>
              <table className="data-table" style={{ fontSize: '11px' }}>
                <thead>
                  <tr>
                    <th>정책 코드</th>
                    <th>분류 가이드라인</th>
                    <th>조치 프로세스</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--text-bright)' }}>P-DEL</td>
                    <td>0바이트 파일, 손상된 무의미 녹취</td>
                    <td>영구 폐기 및 폐기 승인 감사 로그 기록</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--text-bright)' }}>P-RETRY</td>
                    <td>암호화 마스터 키 매핑 오류, 코덱 손상</td>
                    <td>마스터 키 갱신 및 디코딩 필터 적용 후 재처리</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--text-bright)' }}>P-HOLD</td>
                    <td>DB 메타데이터 누락, 소유자 식별 불가</td>
                    <td>이송 보류 후 법무/컴플라이언스팀 소명 심의 회부</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Regulatory Compliance Guide */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Info size={14} />
              <span>개인정보보호 및 법적 증빙 통제 안내</span>
            </div>
          </div>
          <div className="panel-body" style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.6', padding: '16px' }}>
            <p style={{ marginBottom: '8px' }}>
              <strong>1. 원본 삭제 통제:</strong> 규제당국 지침에 의거, 이송 격리 대상에 등록된 모든 원본 파일은 후속 소명 및 정책 승인이 확정되어 전수 감사 이력이 등재되기 전까지 <strong>임의 파기 및 원본 삭제가 원천 금지</strong>됩니다.
            </p>
            <p>
              <strong>2. 감사 추적성(Traceability):</strong> 조치 정책 코드에 따른 모든 소명 및 조치 이력은 블록체인 타임스탬프와 결합하여 무결성이 증빙되며, 최종 검증 보고서의 보강 증빙 자료로 첨부됩니다.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slide-in {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default QuarantineManager;
