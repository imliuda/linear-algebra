import { useState } from 'react';
import { basePath } from '@/scripts/site';

const bytesPerLayer = 4 * (128 + 80 + 1);
const initialBudget = 6000;
const landscape = basePath + '/preface/landscape/';

export function LandscapeSheet() {
  const limit = Math.floor(initialBudget / bytesPerLayer);
  return <template data-offline="landscape-budget-title">
    <div className="sail-sheet">
      <p>对照原图看船身上方。图下的数是传输所需的总字节数。每层要 {bytesPerLayer} 字节，预算内的 {limit} 种方案都在这里。</p>
      <div className="sail-grid">
        {Array.from({length:limit + 1}, (_, k) => <figure key={k}>
          <img data-offline-png="" src={landscape + (k || 'original') + '.png'}
            alt={k ? '山水图的前 ' + k + ' 层重建结果' : '原图，船身上方的白帆向右收尖'}/>
          <figcaption>{k ? k + ' 层 · ' + k * bytesPerLayer + ' 字节' : '原图 · 128 × 80 像素'}</figcaption>
        </figure>)}
      </div>
    </div>
  </template>;
}

export function LandscapeBudgetLab() {
  const [rank, setRank] = useState(1);
  const [budget, setBudget] = useState(initialBudget);
  const [verdicts, record] = useState<Record<number, boolean>>({});
  const used = bytesPerLayer * rank;
  const limit = Math.floor(budget / bytesPerLayer);
  const tested = Array.from({length:limit}, (_,i)=>i+1);
  const best = tested.find(i=>verdicts[i]);
  const unknown = tested.filter(i=>verdicts[i]===undefined && (!best || i<best));

  return <section className="svd-lab vector-lab" aria-labelledby="landscape-budget-title">
    <div className="svd-lab-head">
      <h3 id="landscape-budget-title">预算之内，能看清白帆吗？</h3>
      <p>上图是重建结果，下图是原图。对照船身上方的轮廓，把每层的判断记下来。每层按 209 个数、每个数 4 字节估算。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <figure style={{margin:0}}>
          <img width="384" height="240" style={{width:'100%',height:'auto',imageRendering:'pixelated'}}
            src={landscape+rank+'.png'} alt={'山水图的前 '+rank+' 层重建结果'}/>
          <figcaption>保留 {rank} 层</figcaption>
          <img width="384" height="240" style={{width:'100%',height:'auto',imageRendering:'pixelated'}}
            src={landscape+'original.png'} alt="原图中船身上方有一面向右收尖的白帆"/>
          <figcaption>原图 · 128 × 80 像素</figcaption>
        </figure>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>保留层数 <b>{rank}</b>
            <input type="range" min="1" max="24" value={rank} onChange={e=>setRank(e.target.valueAsNumber)}/>
          </label>
        </div>
        <div className="vector-presets" role="group" aria-label="当前层数的辨认结果">
          {[true,false].map(ok=><button type="button" key={String(ok)} aria-pressed={verdicts[rank]===ok}
            className={verdicts[rank]===ok?'active':''} onClick={()=>record({...verdicts,[rank]:ok})}>
            {ok?'看得清':'还看不清'}
          </button>)}
          <button type="button" onClick={()=>record({})}>清空记录</button>
        </div>
        <div className="vector-presets" role="group" aria-label="传输预算">
          {[5000,initialBudget,8400].map(n=><button key={n} type="button" aria-pressed={budget===n}
            className={budget===n?'active':''} onClick={()=>setBudget(n)}>{n} 字节</button>)}
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>因子占用（字节）</dt><dd>{used}</dd></div>
          <div><dt>预算允许的最多层数</dt><dd>{limit}</dd></div>
          <div><dt>这一档还可用的字节</dt><dd>{used>budget?'超出 '+(used-budget):budget-used}</dd></div>
        </dl>
        <p className="svd-note" role="status">
          {used>budget ? '即使这一档看得清，也要多花 '+(used-budget)+' 字节。' :
            verdicts[rank]===true ? '你在 '+rank+' 层看清了白帆，花了 '+used+' 字节。' :
            verdicts[rank]===false ? '你在 '+rank+' 层没看清，省下的字节用得上吗？' : ''}
          {best ? '已试过且没超预算的方案中，最少用 '+best+' 层就看得清。'
            : unknown.length ? '暂未找到既看得清又不超预算的层数。' : '允许的层数都试过了，按你的标准没有一档合格。'}
          {unknown.length ? '还可试 '+unknown.join('、')+' 层。' : best ? '更少的层数都试过了。' : '试试增大预算。'}
        </p>
      </div>
    </div>
  </section>;
}
