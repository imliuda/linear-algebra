import { basePath } from '@/scripts/site';
import { useState } from 'react';
import data from '../../data/bike-week.json';

const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const px = (hour: number) => 42 + hour * 15;
const py = (count: number) => 182 - count * 0.25;
const points = (series: number[]) => series.map((n, h) => px(h) + ',' + py(n)).join(' ');

const two = (n: number) => n.toFixed(2).replace('-', '−');
const signed = (n: number) => (n > 0 ? '+' : '') + two(n);
function reconstruct(day: number, hour: number, rank: number) {
  return data.modes.slice(0, rank).reduce((sum, mode, j) => sum + data.weights[day][j] * mode[hour], 0);
}

const weekErrors = [1, 2, 3].map(k =>
  data.week.flatMap((row, d) => row.map((mean, h) => Math.abs(reconstruct(d, h, k) - mean)))
);
const weekStats = weekErrors.map((errors, i) => ({
  rmse: Math.sqrt(errors.reduce((sum, e) => sum + e * e, 0) / errors.length),
  worse: i ? errors.filter((e, j) => e > weekErrors[i - 1][j]).length : 0,
}));

function SourceNote() {
  return <p className="svd-note">数据来自 H. Fanaee-T 的 <a href="https://doi.org/10.24432/C5W894">Bike Sharing</a>（UCI，<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>）。分时汇总、重构、预报及配套论文见 <a href={basePath + '/book/topics/a/06/06/#bike-source'}>A6.6.3</a>。</p>;
}

export function BikeWeekLab() {
  const [day, setDay] = useState(1);
  const [rank, setRank] = useState(1);
  const [hour, setHour] = useState(8);
  const observed = data.week[day];
  const reconstructed = observed.map((_, h) => reconstruct(day, h, rank));
  const addition = data.weights[day][rank-1] * data.modes[rank-1][hour];
  const cell = day * observed.length + hour;
  const before = weekErrors[rank - 2]?.[cell];
  const after = weekErrors[rank - 1][cell];
  const precision = before !== undefined && two(before) === two(after) ? 3 : 2;
  const { rmse, worse } = weekStats[rank - 1];
  const morningGap = data.week[1][8] - data.week[6][8];
  const reconstructedGap = reconstruct(1, 8, rank) - reconstruct(6, 8, rank);
  const gapError = reconstructedGap - morningGap;
  return <section className="svd-lab vector-lab" aria-labelledby="bike-week-title">
    <div className="svd-lab-head"><h3 id="bike-week-title">周表的原曲线和重构曲线</h3>
      <p>实线是 2011 年初至 2012 年 6 月底，整个共享单车系统在同一星期几、同一小时内的平均租借次数。虚线是重构结果。移动竖线可以逐小时核对。</p></div>
    <div className="svd-lab-grid bike-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 418 220" role="img" aria-label={days[day] + '平均租借曲线和秩 ' + rank + ' 的重构曲线'}>
        {[0, 200, 400, 600].map(n => <g key={n}>
          <line x1={px(0)} x2={px(23)} y1={py(n)} y2={py(n)} stroke="var(--line)"/>
          <text x="35" y={py(n)+4} textAnchor="end" fill="var(--ink)" fontSize="16">{n}</text></g>)}
        {[0, 4, 8, 12, 16, 20, 23].map(h => <text key={h} x={px(h)} y="206" textAnchor="middle" fill="var(--ink)" fontSize="16">{h}时</text>)}
        <line x1={px(hour)} x2={px(hour)} y1="20" y2="187" stroke="var(--muted)" />
        <polyline points={points(observed)} fill="none" stroke="var(--green)" strokeWidth="3"/>
        <polyline points={points(reconstructed)} fill="none" stroke="var(--orange)" strokeWidth="2.5" strokeDasharray="6 4"/>
        <circle cx={px(hour)} cy={py(observed[hour])} r="4" fill="var(--green)"/>
        <circle cx={px(hour)} cy={py(reconstructed[hour])} r="4" fill="var(--paper)" stroke="var(--orange)" strokeWidth="2"/>
      </svg></div><div className="svd-panel">
      <div className="vector-controls">
        <label>查看星期 <select value={day} onChange={e=>setDay(Number(e.target.value))}>
          {days.map((name, i) => <option key={name} value={i}>{name}</option>)}
        </select></label>
        <label>保留项数 <b>{rank}</b><input type="range" min="1" max="3" value={rank} onChange={e=>setRank(Number(e.target.value))}/></label>
        <label>核对时刻 <b>{hour} 时</b><input type="range" min="0" max="23" value={hour} onChange={e=>setHour(Number(e.target.value))}/></label>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>训练均值（次/小时）</dt><dd>{two(observed[hour])}</dd></div>
        <div><dt>重构值（次/小时）</dt><dd>{two(reconstructed[hour])}</dd></div>
        <div><dt>重构减均值（次/小时）</dt><dd>{signed(reconstructed[hour] - observed[hour])}</dd></div>
        <div><dt>本格的历史记录</dt><dd>{data.counts[day][hour]} 条</dd></div>
        <div><dt>本格绝对误差（次）</dt><dd>{before !== undefined && before.toFixed(precision) + ' → '}{after.toFixed(precision)}</dd></div>
        <div><dt>全表均方根误差（次）</dt><dd>{rank > 1 && two(weekStats[rank - 2].rmse) + ' → '}{two(rmse)}</dd></div>
      </dl>
      <p className="svd-note" aria-live="polite">
        {days[day]} {hour} 时，第 {rank} 项给这一格加上 {signed(addition)} 次。
        {before === undefined ? '多留一项，看看本格与全表的误差怎样变。'
          : <>从 {rank - 1} 项到 {rank} 项，全表误差下降，168 格中却有 {worse} 格的绝对误差变大。本格的误差{after > before ? '变大了' : after < before ? '变小了' : '不变'}。</>}
      </p>
      {hour === 8 && (day === 1 || day === 6) && <p className="svd-note" aria-live="polite">
        早八点到九点，周一比周六平均多租 {two(morningGap)} 次。重构后多 {two(reconstructedGap)} 次，差额{gapError > 0 ? '高估' : '低估'} {two(Math.abs(gapError))} 次。
      </p>}
    </div></div>
    <p className="svd-note">各项按原值计算，显示时才舍入。把奇异值与方向分开存，{rank} 项共需 {32 * rank} 个数。</p>
    <SourceNote />
  </section>;
}

export function CompactCalendarLab() {
  const [day, setDay] = useState(1);
  const [year, setYear] = useState(2012);
  const [hour, setHour] = useState(8);
  const first = 3 + 2 * day;
  const v1 = data.modes[0][hour];
  const v2 = data.modes[1][hour];
  const row = [1, year - 2011, ...days.flatMap((_, i) => i === day ? [v1, v2] : [0, 0])];
  return <section className="svd-lab vector-lab" aria-labelledby="compact-calendar-title">
    <div className="svd-lab-head">
      <h3 id="compact-calendar-title">填一行预报用的日历表</h3>
      <p>每格的列号下面是交给程序的数。先换星期，再换年份，最后换小时。</p>
    </div>
    <div className="vector-presets">
      {days.map((name, i) => <button key={name} type="button" className={day === i ? 'active' : ''}
        aria-pressed={day === i} onClick={() => setDay(i)}>{name}</button>)}
    </div>
    <div className="vector-presets">
      {[2011, 2012].map(y => <button key={y} type="button" className={year === y ? 'active' : ''}
        aria-pressed={year === y} onClick={() => setYear(y)}>{y} 年</button>)}
      {[8, 17].map(h => <button key={h} type="button" className={hour === h ? 'active' : ''}
        aria-pressed={hour === h} onClick={() => setHour(h)}>{h} 点</button>)}
    </div>
    <div aria-live="polite">
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(5.3rem, 1fr))', gap: '0.35rem'}}>
        {row.map((value, i) => <div key={i} data-calendar-column={i+1} style={{textAlign: 'center', fontVariantNumeric: 'tabular-nums', padding: '0.3rem 0', border: '1px solid var(--line)', color: value ? 'var(--ink)' : 'var(--muted)'}}>
          <small>第 {i+1} 列</small><br />
          {value ? <b>{i < 2 ? value : value.toFixed(5).replace('-', '−')}</b> : '0'}
        </div>)}
      </div>
      <p className="svd-note">第 1 列始终是 1。{year} 年在第 2 列填 {year - 2011}。{days[day]}占第 {first}、{first + 1} 列，填入两条曲线在 {hour} 点的值。其余六天的权重都乘零。</p>
    </div>
    <SourceNote />
  </section>;
}

export function ForecastGapLab() {
  const [index, choose] = useState(1);
  const [rank, setRank] = useState(2);
  const [reveal, setReveal] = useState(false);
  const {day, actual} = data.mornings[index];
  const mean = data.week[day][8];
  const sent = rank ? reconstruct(day, 8, rank) : mean;
  const gap = sent - actual;
  const original = mean - actual;
  const improvement = Math.abs(original) - Math.abs(gap);
  const stored = rank ? 32 * rank : 168;
  const values = [mean, sent, actual];
  const names = ['训练均值', '终端报数', '当班实际'];
  return <section className="svd-lab vector-lab" aria-labelledby="forecast-gap-title">
    <div className="svd-lab-head">
      <h3 id="forecast-gap-title">七个早班的重构和预报</h3>
      <p>选取 2012 年 7 月第一周的一个早班，预报全系统八点到九点的租借次数。先看八点前能报出的两个数，再揭开当班记录。切换传法时仍核对同一个小时。</p>
    </div>
    <div className="vector-presets">
      {data.mornings.map((r,i) => <button key={r.date} type="button" className={i===index ? 'active' : ''}
        aria-pressed={i===index} onClick={()=>{choose(i); setReveal(false);}}>{i+1} 日{days[r.day]}</button>)}
    </div>
    <div className="svd-lab-grid bike-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 348 255" role="img" aria-label={days[day]+'八点，训练均值 '+two(mean)+'，终端报数 '+two(sent)+(reveal?'，实际 '+actual:'，尚未揭晓实际记录')}>
          {values.map((n,i) => {
            const visible = i!==2 || reveal;
            return <g key={i} transform={`translate(16 ${8+71*i})`}>
              <text y="19" fontSize="16" fill="currentColor">{names[i]}</text>
              <text x="316" y="19" textAnchor="end" fontSize="16" fill="currentColor">{visible ? (i===2 ? n : two(n)) : '九点揭晓'}</text>
              <rect y="31" width="316" height="19" rx="3" fill="var(--line)"/>
              {visible && <rect y="31" width={316*n/700} height="19" rx="3" fill={['var(--green)','var(--orange)','var(--ink)'][i]}/>}
            </g>;
          })}
          <text x="16" y="239" fill="currentColor" fontSize="15">同一刻度，满格为 700 次</text>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets">
          {[1,2,3,0].map(k=><button key={k} type="button" aria-pressed={k===rank} className={k===rank ? 'active' : ''}
            onClick={()=>setRank(k)}>{k ? k+' 项' : '完整表'}</button>)}
          <button type="button" aria-pressed={reveal} className={reveal ? 'active' : ''} onClick={()=>setReveal(!reveal)}>
            {reveal ? '遮住实际记录' : '查看实际记录'}
          </button>
        </div>
        <div aria-live="polite">
          <dl className="svd-readout">
            <div><dt>报数减均值</dt><dd>{signed(sent-mean)}</dd></div>
            <div><dt>均值减实际</dt><dd>{reveal ? signed(original) : '待核对'}</dd></div>
            <div><dt>报数减实际</dt><dd>{reveal ? signed(gap) : '待核对'}</dd></div>
            <div><dt>存储个数</dt><dd>{stored}</dd></div>
          </dl>
          <p className="svd-note">{stored>64 ? '这份对照要多存 '+(stored-64)+' 个数，装不进终端。' :
            rank===2 ? '两条曲线占 48 个数，星期权重与倍率占 16 个，刚好用满。' : '这一项用去 32 个数，还能再放一项。'}</p>
          <p className="svd-note">{!reveal ? rank===0 ? '历史均值一项没改。九点以后才能知道预报准不准。' :
            '两个报数的中点约为 '+two((mean+sent)/2)+' 次。实际次数'+(sent>mean?'高于':'低于')+'这个分界时，重构表更准。' : rank===0 ?
            '原表完整送达，剩下的是历史均值与当班实际的差。' :
            '与完整表相比，这次预报的绝对误差'+(improvement>0?'减少了':'增加了')+two(Math.abs(improvement))+' 次。'}</p>
          {reveal && rank > 0 && <p className="svd-note">
            {original * (sent - mean) > 0 ? '重构的改动和原来的预报误差同向，偏差越积越大。'
              : original * gap < 0 ? '重构的改动越过了实测值。要比较优劣，看两边离实测值各有多远。'
              : '重构的改动抵消了部分预报误差。'}
            {signed(sent - mean)} 与 {signed(original)} 相加，按未舍入的数算得 {signed(gap)}。
          </p>}
        </div>
      </div>
    </div>
    <SourceNote />
  </section>;
}

const evening = data.tuesdays.map(r=>r.actual);
const average = evening.reduce((total,x)=>total+x,0)/evening.length;
const ordered = [...evening].sort((a,b)=>a-b);
const options = [
  {name:'日历预测', value:data.tuesdays[0].forecast},
  {name:'事后均值', value:average},
  {name:'中位数', value:ordered[Math.floor(ordered.length/2)]},
  {name:'极差中点', value:(ordered[0]+ordered[ordered.length-1])/2},
];

export function TuesdayLab() {
  const [guess, setGuess] = useState(options[0].value);
  const errors = evening.map(n=>Math.abs(guess-n));
  const rmse = Math.hypot(...errors)/Math.sqrt(errors.length);
  const mae = errors.reduce((s,x)=>s+x,0)/errors.length;
  const largest = Math.max(...errors);
  const y = (n:number)=>239-n*0.21;
  const x = (i:number)=>58+23*i;
  return <section className="svd-lab vector-lab" aria-labelledby="tuesday-title">
    <div className="svd-lab-head">
      <h3 id="tuesday-title">十三个周二共用一个预报</h3>
      <p>圆点依次为测试期每个周二 17 时到 18 时全系统的实际租借次数。移动预测横线，观察各条竖虚线的长度。只有“日历预测”来自预先拟合的模型，其余位置供事后比较。</p>
    </div>
    <div className="vector-presets">
      {options.map(({name,value})=><button key={name} type="button" aria-pressed={guess===value}
        className={guess===value?'active':''} onClick={()=>setGuess(value)}>{name}</button>)}
    </div>
    <div className="svd-lab-grid bike-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 356 284" role="img" aria-label={`共同预报 ${two(guess)} 次，十三次实测从 50 到 943，最大偏差 ${two(largest)}`}>
          {[0,250,500,750,1000].map(n=><g key={n}>
            <line x1="49" y1={y(n)} x2="344" y2={y(n)} stroke="var(--line-strong)"/>
            <text x="44" y={y(n)+5} textAnchor="end" fontSize="15" fill="currentColor">{n}</text>
          </g>)}
          {evening.map((n,i)=><line key={i} x1={x(i)} x2={x(i)} y1={y(n)} y2={y(guess)} stroke="var(--muted)" strokeDasharray="4 3" strokeWidth="1.6" />)}
          <line x1="49" y1={y(guess)} x2="344" y2={y(guess)} stroke="var(--orange)" strokeWidth="3"/>
          {evening.map((n,i)=><circle key={i} cx={x(i)} cy={y(n)} r="5" fill="var(--green)">
            <title>{data.tuesdays[i].date + '，' + n + ' 次'}</title>
          </circle>)}
          {[0,5,9,12].map(i=><text key={i} x={x(i)} y="266" fontSize="15" textAnchor="middle" fill="currentColor">{data.tuesdays[i].date.slice(5).replace('-','/')}</text>)}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>共同报数 <b>{two(guess)} 次</b>
            <input type="range" min="0" max="1000" step="1" aria-valuetext={two(guess)+' 次'} value={Math.round(guess)} onChange={e=>setGuess(Number(e.target.value))} />
          </label>
        </div>
        <div aria-live="polite">
          <dl className="svd-readout">
            <div><dt>RMSE</dt><dd>{two(rmse)}</dd></div>
            <div><dt>MAE</dt><dd>{two(mae)}</dd></div>
            <div><dt>最大绝对误差</dt><dd>{two(largest)}</dd></div>
            <div><dt>平均预测减实际</dt><dd>{signed(guess-average)}</dd></div>
          </dl>
          <p className="svd-note">拖动以整次为步长。预设按钮按未舍入的数值计算，显示保留两位小数。</p>
        </div>
      </div>
    </div>
    <p className="svd-note">按日期依次记录的次数为 {evening.join('、')}。</p>
    <SourceNote />
  </section>;
}
