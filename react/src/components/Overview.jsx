import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  Database, 
  HardDrive, 
  Activity, 
  AlertTriangle,
  Clock,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  FileAudio
} from 'lucide-react';

function Overview({ progress, bandwidth, cpuUsage, transferredBytes, transferredFiles, isTransferring, viewMode, cost, eta, isFreezeActive }) {
  const [chartData, setChartData] = useState([]);

  // Pie chart data for Codec Distribution [포맷/코덱 기능]
  const codecData = [
    { name: 'WAV (Pass-through)', value: 85, color: '#10b981' },
    { name: 'MP3 (Pass-through)', value: 12, color: '#3b82f6' },
    { name: 'G.729 (Transcoded)', value: 3, color: '#f59e0b' }
  ];

  useEffect(() => {
    const data = [];
    const now = new Date();
    for (let i = 14; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 2000);
      data.push({
        time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        bandwidth: isTransferring ? parseFloat((24.5 + Math.random() * 2 - 1).toFixed(1)) : 0,
        cpu: isTransferring ? parseFloat((48.2 + Math.random() * 10 - 5).toFixed(1)) : 12.4,
        cost: 1420.50 + (14 - i) * 0.08
      });
    }
    setChartData(data);
  }, []);

  useEffect(() => {
    if (chartData.length === 0) return;
    const newPoint = {
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      bandwidth: bandwidth,
      cpu: cpuUsage,
      cost: cost
    };
    setChartData(prev => [...prev.slice(1), newPoint]);
  }, [bandwidth, cpuUsage, cost]);

  const formatFileCount = (count) => {
    if (count >= 100000000) {
      return `${(count / 100000000).toFixed(2)} 억 개`;
    }
    return `${count.toLocaleString()} 개`;
  };

  // Calculate ETA calendar time
  const getEtaDateTime = () => {
    const now = new Date();
    const etaDate = new Date(now.getTime() + eta * 60000);
    return etaDate.toLocaleString('ko-KR', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit',
      weekday: 'short'
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* 1. EXECUTIVE VIEW - Business Oriented Metrics */}
      {viewMode === 'executive' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
          
          {/* Executive Widgets Grid */}
          <div className="grid-cols-4">
            {/* Total Scale */}
            <div className="kpi-card info">
              <div className="kpi-label">총 사업 예산 및 대상</div>
              <div className="kpi-value">1.2 PB</div>
              <div className="kpi-subtext">
                <Database size={12} />
                <span>4.5억 개 녹취 데이터 이관</span>
              </div>
            </div>

            {/* Estimated Completion (ETA) */}
            <div className="kpi-card success" style={{ borderColor: 'var(--color-success)' }}>
              <div className="kpi-label">완료 예상 시간 (ETA)</div>
              <div className="kpi-value" style={{ fontSize: '18px' }}>{getEtaDateTime()}</div>
              <div className="kpi-subtext">
                <Clock size={12} />
                <span>남은 시간: 약 {Math.ceil(eta / 60)}시간 ({eta}분)</span>
              </div>
            </div>

            {/* Simulated Cloud Infrastructure Cost */}
            <div className="kpi-card warning">
              <div className="kpi-label">누적 인프라 추정 비용</div>
              <div className="kpi-value">${cost.toLocaleString(undefined, {minimumFractionDigits: 2})} USD</div>
              <div className="kpi-subtext">
                <DollarSign size={12} />
                <span>Egress 및 컴퓨팅 가상 비용</span>
              </div>
            </div>

            {/* Overall Security Health */}
            <div className="kpi-card">
              <div className="kpi-label">법적 원본성 준수율</div>
              <div className="kpi-value" style={{ color: 'var(--color-info)' }}>100%</div>
              <div className="kpi-subtext">
                <ShieldCheck size={12} style={{ color: 'var(--color-info)' }} />
                <span>보안 통제실 규격 통과</span>
              </div>
            </div>
          </div>

          {/* Large Executive Progress and Cost Trend */}
          <div className="grid-cols-3">
            {/* Big Progress bar panel */}
            <div className="panel" style={{ gridColumn: 'span 2' }}>
              <div className="panel-header">
                <span>프로젝트 전체 마일스톤 달성도</span>
                <span style={{ color: 'var(--color-success)', fontWeight: 'bold' }}>{progress}% 완료</span>
              </div>
              <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '20px', padding: '24px' }}>
                <div className="progress-bar-container" style={{ height: '18px', borderRadius: '9px' }}>
                  <div 
                    className="progress-bar-fill success" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                  <div>
                    <span style={{ display: 'block', fontWeight: 600, color: 'var(--text-bright)' }}>초기 벌크 단계</span>
                    <span>30% 달성 (완료)</span>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ display: 'block', fontWeight: 600, color: isFreezeActive ? 'var(--color-success)' : 'var(--text-muted)' }}>
                      델타 컷오버 단계
                    </span>
                    <span>{isFreezeActive ? '동작 활성 (3배속 이송 중)' : '진행 대기 중'}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ display: 'block', fontWeight: 600 }}>최종 안정화 단계</span>
                    <span>안정성 증빙 (100% 달성시)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cost Gauge Panel */}
            <div className="panel">
              <div className="panel-header">
                <span>실시간 인프라 가속 비용 현황</span>
              </div>
              <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '10px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>현재 예산 집행률:</span>
                  <span style={{ fontSize: '16px', fontWeight: 'bold', color: 'var(--text-bright)' }}>
                    {((cost / 5000) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="progress-bar-container" style={{ height: '6px' }}>
                  <div className="progress-bar-fill" style={{ width: `${(cost / 5000) * 100}%`, backgroundColor: 'var(--color-warning)' }}></div>
                </div>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  이관 가속화(Freeze 전환) 시 네트워크 대역폭 증가에 따라 Egress 비용의 일시적 상승이 관찰됩니다. (예산 한도: $5,000 USD)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ENGINEER VIEW - Technical Metrics & Chart (Original Layout + Extra charts) */}
      {viewMode === 'engineer' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
          
          {/* Original 4 KPI Grid */}
          <div className="grid-cols-4">
            <div className="kpi-card info">
              <div className="kpi-label">총 이관 대상 데이터</div>
              <div className="kpi-value">1.2 PB</div>
              <div className="kpi-subtext">
                <Database size={12} />
                <span>약 4억 5,000만 개 파일</span>
              </div>
            </div>

            <div className="kpi-card success">
              <div className="kpi-label">이관 진척률</div>
              <div className="kpi-value">{progress}%</div>
              <div className="kpi-subtext">
                <HardDrive size={12} />
                <span>{transferredBytes} TB 완료 / {formatFileCount(transferredFiles)} 이송</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">실시간 처리 대역폭</div>
              <div className="kpi-value">{bandwidth} Gbps</div>
              <div className="kpi-subtext" style={{ color: bandwidth > 0 ? 'var(--color-success)' : 'var(--text-muted)' }}>
                <Activity size={12} />
                <span>{bandwidth > 0 ? '네트워크 Throttling 통제 활성' : '전송 중단'}</span>
              </div>
            </div>

            <div className="kpi-card danger">
              <div className="kpi-label">쓰레기/격리 데이터</div>
              <div className="kpi-value">3 건</div>
              <div className="kpi-subtext">
                <AlertTriangle size={12} />
                <span>소명 관리 검토 대기 중</span>
              </div>
            </div>
          </div>

          {/* Line Chart Panel */}
          <div className="panel">
            <div className="panel-header">
              <span>실시간 네트워크 대역폭 & CPU 처리 속도 추이</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'normal' }}>갱신 주기: 1s</span>
            </div>
            <div className="panel-body" style={{ height: '200px', padding: '12px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBandwidth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-info)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-info)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252733" />
                  <XAxis dataKey="time" stroke="#5f627d" fontSize={10} tickLine={false} />
                  <YAxis stroke="#5f627d" fontSize={10} tickLine={false} />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="custom-recharts-tooltip">
                            <p style={{ fontWeight: 600, color: 'var(--text-bright)', marginBottom: '4px' }}>
                              시각: {payload[0].payload.time}
                            </p>
                            <p style={{ color: 'var(--color-primary)' }}>
                              대역폭: {payload[0].value} Gbps
                            </p>
                            <p style={{ color: 'var(--color-info)' }}>
                              CPU 사용량: {payload[1] ? payload[1].value : 0} %
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="bandwidth" 
                    name="네트워크 대역폭 (Gbps)" 
                    stroke="var(--color-primary)" 
                    fillOpacity={1} 
                    fill="url(#colorBandwidth)" 
                    strokeWidth={2}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="cpu" 
                    name="CPU 처리 속도 (%)" 
                    stroke="var(--color-info)" 
                    fillOpacity={1} 
                    fill="url(#colorCpu)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 3. COMMON - [포맷/코덱] Donut Chart & Throttling Status (Combined Layout) */}
      <div className="grid-cols-3">
        {/* Codec PieChart Panel */}
        <div className="panel" style={{ gridColumn: 'span 2' }}>
          <div className="panel-header">
            <span>녹취 포맷 및 코덱 분포 (원본 포맷 보존 비율 모니터링)</span>
            <span style={{ color: 'var(--color-success)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FileAudio size={12} />
              <span>원본 보존율: 97.0% (트랜스코딩 최소화)</span>
            </span>
          </div>
          <div className="panel-body" style={{ display: 'flex', alignItems: 'center', height: '180px', padding: '12px' }}>
            <div style={{ width: '50%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={codecData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {codecData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px' }}>
              {codecData.map((item, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color, display: 'inline-block' }}></span>
                    <span style={{ color: 'var(--text-bright)', fontWeight: 500 }}>{item.name}</span>
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 'bold' }}>{item.value}%</span>
                </div>
              ))}
              <div style={{ 
                borderTop: '1px solid var(--border-color)', 
                paddingTop: '8px', 
                color: 'var(--text-muted)', 
                fontSize: '10px',
                lineHeight: '1.4'
              }}>
                * <strong>G.729</strong> 코덱은 신규 시스템 재생기 규격 미지원으로 인해 PCM WAV로 불가피하게 트랜스코딩 변환 중입니다. (음질 손실 기준 합의 완료)
              </div>
            </div>
          </div>
        </div>

        {/* Network Throttling / I/O Status Panel */}
        <div className="panel">
          <div className="panel-header">
            <span>인프라 스토리지 I/O 부하 모니터링</span>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>스토리지 읽기 IOPS:</span>
                <span style={{ fontWeight: 'bold', color: 'var(--text-bright)' }}>14,520 IOPS</span>
              </div>
              <div className="progress-bar-container" style={{ height: '4px' }}>
                <div className="progress-bar-fill" style={{ width: '72.5%', backgroundColor: 'var(--color-primary)' }}></div>
              </div>
            </div>
            
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>네트워크 포트 대역폭 사용량:</span>
                <span style={{ fontWeight: 'bold', color: 'var(--text-bright)' }}>{isTransferring ? '98.0%' : '0%'}</span>
              </div>
              <div className="progress-bar-container" style={{ height: '4px' }}>
                <div className="progress-bar-fill" style={{ width: isTransferring ? '98%' : '0%', backgroundColor: 'var(--color-info)' }}></div>
              </div>
            </div>

            <div style={{ 
              backgroundColor: '#161720', 
              padding: '8px', 
              borderRadius: '4px', 
              fontSize: '10px', 
              color: 'var(--text-muted)',
              lineHeight: '1.4'
            }}>
              <strong>Throttling 보호 통제:</strong> 원본 스토리지의 디렉토리 IOPS 임계치 과부하 방지를 위해 이관 엔진이 25Gbps 수준에서 네트워크 대역폭 제한을 적용하고 있습니다.
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default Overview;
