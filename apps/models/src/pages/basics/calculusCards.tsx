import { useState, type ComponentType } from 'react';

export const CALCULUS_COMPONENTS: Record<string, ComponentType> = {
  limit: LimitCard,
  derivative: DerivativeCard,
  'partial-derivative': PartialDerivativeCard,
  jacobian: JacobianCard,
  'chain-rule': ChainRuleCard,
  'second-derivative': SecondDerivativeCard,
  taylor: TaylorCard,
  lagrange: LagrangeCard,
  integral: IntegralCard,
};





































function JacobianCard() {
  const [x, setX] = useState(1);
  const [y, setY] = useState(0.8);
  const j11 = 2 * x;
  const j12 = 1;
  const j21 = 1;
  const j22 = 2 * y;
  const deltaX = 0.3;
  const deltaY = 0.2;
  const outX = j11 * deltaX + j12 * deltaY;
  const outY = j21 * deltaX + j22 * deltaY;
  const leftCx = 78;
  const rightCx = 224;
  const cy = 92;
  const inputScale = 100;
  const outputScale = 36;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：多路信号同时变化</strong>
        <p>
          一个多传感器设备有多个输入和多个输出，雅可比矩阵告诉每个输入的小变化会分别影响哪些输出以及影响多少。
        </p>
      </div>
      <p>
        标量函数对多个输入求导得到梯度向量；向量值函数（多个输出）对多个输入求导，把所有偏导排成矩阵就是雅可比矩阵（Jacobian）。第 i 行是第 i 个输出对全部输入的梯度，它描述输入微小变化如何线性地传到输出。
      </p>
      <code className="formula">
        F(x, y) = [x² + y, x + y²] · J = [[∂f₁/∂x, ∂f₁/∂y], [∂f₂/∂x, ∂f₂/∂y]] = [[2x, 1], [1, 2y]]
      </code>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x = {x.toFixed(1)}</span>
          <input type="range" min="-2" max="2" step="0.1" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>y = {y.toFixed(1)}</span>
          <input type="range" min="-2" max="2" step="0.1" value={y} onChange={(event) => setY(Number(event.target.value))} />
        </label>
      </div>
      <div className="matrix-work">
        <span className="matrix-cell matrix-cell-active">{j11.toFixed(1)}</span>
        <span className="matrix-cell">{j12.toFixed(1)}</span>
        <span className="matrix-cell">{j21.toFixed(1)}</span>
        <span className="matrix-cell matrix-cell-result">{j22.toFixed(1)}</span>
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 176" role="img" aria-label="输入扰动经过雅可比矩阵映射为输出变化">
          <line x1={leftCx - 58} y1={cy} x2={leftCx + 58} y2={cy} stroke="var(--muted)" />
          <line x1={leftCx} y1={cy - 58} x2={leftCx} y2={cy + 58} stroke="var(--muted)" />
          <line
            x1={leftCx}
            y1={cy}
            x2={leftCx + deltaX * inputScale}
            y2={cy - deltaY * inputScale}
            stroke="var(--c1)"
            strokeWidth="2.6"
          />
          <circle cx={leftCx + deltaX * inputScale} cy={cy - deltaY * inputScale} r="4" fill="var(--c1)" />
          <text x={leftCx} y={cy + 74} textAnchor="middle" className="chart-tick">
            输入扰动 Δx = [0.3, 0.2]
          </text>
          <line x1={rightCx - 58} y1={cy} x2={rightCx + 58} y2={cy} stroke="var(--muted)" />
          <line x1={rightCx} y1={cy - 58} x2={rightCx} y2={cy + 58} stroke="var(--muted)" />
          <line
            x1={rightCx}
            y1={cy}
            x2={rightCx + outX * outputScale}
            y2={cy - outY * outputScale}
            stroke="var(--c2)"
            strokeWidth="2.6"
          />
          <circle cx={rightCx + outX * outputScale} cy={cy - outY * outputScale} r="4" fill="var(--c2)" />
          <text x={rightCx} y={cy + 74} textAnchor="middle" className="chart-tick">
            输出变化 ΔF = J · Δx
          </text>
        </svg>
      </figure>
      <div className="basics-readout">
        <span>∂f₁/∂x = {j11.toFixed(2)}，∂f₁/∂y = 1.00</span>
        <span>∂f₂/∂x = 1.00，∂f₂/∂y = {j22.toFixed(2)}</span>
        <span>
          ΔF = J·Δx = [{outX.toFixed(2)}, {outY.toFixed(2)}]
        </span>
      </div>
    </article>
  );
}

function TaylorCard() {
  const [center, setCenter] = useState(0.8);
  const f = Math.sin;
  const df = Math.cos;
  const d2f = (input: number) => -Math.sin(input);
  const linear = (input: number) => f(center) + df(center) * (input - center);
  const quadratic = (input: number) =>
    f(center) + df(center) * (input - center) + (d2f(center) / 2) * (input - center) ** 2;
  const width = 300;
  const height = 210;
  const plotLeft = 32;
  const plotRight = width - 12;
  const plotTop = 14;
  const plotBottom = height - 24;
  const xMin = -3;
  const xMax = 3;
  const yMin = -1.6;
  const yMax = 1.6;
  const scaleX = (input: number) => plotLeft + ((input - xMin) / (xMax - xMin)) * (plotRight - plotLeft);
  const scaleY = (value: number) =>
    plotBottom - ((value - yMin) / (yMax - yMin)) * (plotBottom - plotTop);
  const toPoints = (func: (input: number) => number) =>
    Array.from({ length: 81 }, (_, index) => {
      const input = xMin + (index / 80) * (xMax - xMin);
      return `${scaleX(input).toFixed(1)},${scaleY(func(input)).toFixed(1)}`;
    }).join(' ');
  const sample = center + 0.8;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：看地图导航</strong>
        <p>
          当前位置的一小段路近似为直线（一阶）；如果考虑道路弯曲，就用抛物线（二阶）。离当前位置越远，直线近似偏差越大。
        </p>
      </div>
      <p>
        泰勒展开（Taylor Expansion）在 x₀ 附近用多项式逼近原函数：一阶展开是一条切线，二阶展开多了一个二次曲率项。离 x₀ 越近近似越准；用直线近似还是加入弯曲修正，思想都来自这里。
      </p>
      <code className="formula">
        f(x) ≈ f(x₀) + f′(x₀)(x - x₀) + ½ f″(x₀)(x - x₀)²
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="原函数、切线近似与二次泰勒近似">
          <line x1={plotLeft} y1={scaleY(0)} x2={plotRight} y2={scaleY(0)} stroke="var(--border)" />
          <line x1={scaleX(0)} y1={plotTop} x2={scaleX(0)} y2={plotBottom} stroke="var(--border)" />
          <polyline points={toPoints(f)} fill="none" stroke="var(--c1)" strokeWidth="2.2" />
          <polyline points={toPoints(linear)} fill="none" stroke="var(--accent)" strokeWidth="2" />
          <polyline points={toPoints(quadratic)} fill="none" stroke="var(--c2)" strokeWidth="2" />
          <circle cx={scaleX(center)} cy={scaleY(f(center))} r="4.5" fill="var(--fg)" />
          <text x={24} y={20} className="chart-tick" fill="var(--c1)">原函数</text>
          <text x={84} y={20} className="chart-tick" fill="var(--accent)">一阶切线</text>
          <text x={144} y={20} className="chart-tick" fill="var(--c2)">二阶近似</text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>展开点 x₀ = {center.toFixed(1)}</span>
          <input type="range" min="-2" max="2" step="0.1" value={center} onChange={(event) => setCenter(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>f(x₀) = {f(center).toFixed(3)}</span>
        <span>f′(x₀) = {df(center).toFixed(3)}</span>
        <span>f″(x₀) = {d2f(center).toFixed(3)}</span>
        <span>
          x₀ + 0.8 处：真实 {f(sample).toFixed(3)} · 一阶 {linear(sample).toFixed(3)} · 二阶{' '}
          {quadratic(sample).toFixed(3)}
        </span>
      </div>
    </article>
  );
}





function LagrangeCard() {
  const [constraint, setConstraint] = useState(2);
  const half = constraint / 2;
  const minimum = constraint * constraint / 2;
  const originX = 100;
  const originY = 152;
  const scale = 24;
  const pointX = originX + half * scale;
  const pointY = originY - half * scale;
  const lineX = originX + constraint * scale;
  const lineY = originY - constraint * scale;
  const arrowDx = 26;
  const arrowDy = -26;
  const radii = [0.5, 1, 1.5, 2, 2.5, 3];
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：预算固定时买最多东西</strong>
        <p>
          总花费限制是一条直线（约束），偏好曲线是等高线；最优方案在两条曲线相切的位置，此时两个梯度方向平行。
        </p>
      </div>
      <p>
        拉格朗日乘子法（Lagrange Multipliers）解决带等式约束的最优化：把目标函数 f 和约束 g=0 组合成拉格朗日函数 L = f − λg，最优解处目标梯度与约束梯度平行（∇f = λ∇g），λ 就是拉格朗日乘子。
      </p>
      <code className="formula">
        min x² + y²，s.t. x + y = c · L = x²+y² − λ(x+y−c) · ∇f = λ∇g
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 230" role="img" aria-label="约束直线与目标函数等高线相切求最优">
          <line x1={12} y1={originY} x2={288} y2={originY} stroke="var(--border)" />
          <line x1={originX} y1={12} x2={originX} y2={216} stroke="var(--border)" />
          {radii.map((radius) => (
            <circle
              key={radius}
              cx={originX}
              cy={originY}
              r={radius * scale}
              fill="none"
              stroke="var(--c1)"
              strokeOpacity={0.45}
              strokeDasharray="4 4"
            />
          ))}
          <line
            x1={originX}
            y1={lineY}
            x2={lineX}
            y2={originY}
            stroke="var(--c3)"
            strokeWidth="2.4"
          />
          <circle cx={pointX} cy={pointY} r="5" fill="var(--accent)" />
          <line
            x1={pointX}
            y1={pointY}
            x2={pointX + arrowDx}
            y2={pointY + arrowDy}
            stroke="var(--accent)"
            strokeWidth="2.4"
          />
          <text x={pointX + arrowDx + 4} y={pointY + arrowDy} className="chart-tick" fill="var(--accent)">
            ∇f
          </text>
          <text x={pointX - 58} y={pointY - 10} className="chart-tick">
            ({half.toFixed(1)}, {half.toFixed(1)})
          </text>
          <text x={lineX - 6} y={lineY - 8} className="chart-tick" fill="var(--c3)">
            x + y = c
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>约束 x + y = {constraint.toFixed(1)}</span>
          <input type="range" min="1" max="4" step="0.2" value={constraint} onChange={(event) => setConstraint(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>
          最优点：x = y = {half.toFixed(2)}
        </span>
        <span>目标最小值 f = c²/2 = {minimum.toFixed(2)}</span>
        <span>
          ∇f = ({constraint.toFixed(2)}, {constraint.toFixed(2)})，∇g = (1, 1)
        </span>
        <span>拉格朗日乘子 λ = {constraint.toFixed(2)}</span>
      </div>
    </article>
  );
}



function LimitCard() {
  const [x, setX] = useState(0.7);
  const value = x === 1 ? null : x + 1;
  const width = 300;
  const height = 200;
  const plotLeft = 34;
  const plotRight = 286;
  const plotTop = 16;
  const plotBottom = 176;
  const xMin = 0.4;
  const xMax = 1.6;
  const yMin = 1;
  const yMax = 3;
  const scaleX = (input: number) => plotLeft + ((input - xMin) / (xMax - xMin)) * (plotRight - plotLeft);
  const scaleY = (output: number) => plotBottom - ((output - yMin) / (yMax - yMin)) * (plotBottom - plotTop);
  const curvePoints = Array.from({ length: 61 }, (_, index) => {
    const input = xMin + (index / 60) * (xMax - xMin);
    if (Math.abs(input - 1) < 0.025) {
      return null;
    }
    return `${scaleX(input).toFixed(1)},${scaleY(input + 1).toFixed(1)}`;
  })
    .filter((point): point is string => point !== null)
    .join(' ');
  const holeX = scaleX(1);
  const holeY = scaleY(2);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：越来越靠近终点</strong>
        <p>
          你每天走剩下路程的一半，永远在靠近终点但未必“到达”；极限关心的是越来越接近哪个值，而不是最后停在哪一点。
        </p>
      </div>
      <p>
        极限（Limit）描述输入 x 无限接近 a 时函数值趋近的目标。函数在 a 点可以无定义，只要左右两边越来越靠近同一个值，极限仍然存在；如果这个极限恰好等于 f(a)，函数在 a 处连续。
      </p>
      <code className="formula">
        lim x→1 (x²−1)/(x−1) = lim x→1 (x+1) = 2
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="函数趋近可去间断点附近的极限">
          <line x1={plotLeft} y1={scaleY(0)} x2={plotRight} y2={scaleY(0)} stroke="var(--border)" />
          <line x1={scaleX(0)} y1={plotTop} x2={scaleX(0)} y2={plotBottom} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <polyline points={curvePoints} fill="none" stroke="var(--c1)" strokeWidth="2.4" />
          <circle cx={holeX} cy={holeY} r="5" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.4" />
          {value !== null && (
            <circle cx={scaleX(x)} cy={scaleY(value)} r="4.5" fill="var(--accent)" />
          )}
          <line x1={scaleX(x)} y1={scaleY(value ?? 2)} x2={scaleX(x)} y2={plotBottom} stroke="var(--border)" strokeDasharray="3 4" />
          <text x={holeX + 10} y={holeY - 8} className="chart-tick" fill="var(--accent)">
            极限 = 2（此处无定义）
          </text>
          <text x={plotLeft + 4} y={plotBottom + 16} className="chart-tick">0.4</text>
          <text x={plotRight - 16} y={plotBottom + 16} className="chart-tick">1.6</text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x = {x.toFixed(1)}</span>
          <input type="range" min="0.5" max="1.5" step="0.1" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>x = {x.toFixed(2)}</span>
        <span>f(x) = {value === null ? '无定义（0/0）' : value.toFixed(2)}</span>
        <span>|x − 1| = {Math.abs(x - 1).toFixed(2)}</span>
        <span>|f(x) − 2| = {value === null ? '—' : Math.abs(value - 2).toFixed(2)}</span>
        <span>极限存在且为 2，但原函数在 x=1 处不连续（无定义）</span>
      </div>
    </article>
  );
}









function SecondDerivativeCard() {
  const [x, setX] = useState(1);
  const value = (input: number) => input ** 3 / 3 - input;
  const first = (input: number) => input ** 2 - 1;
  const second = (input: number) => 2 * input;
  const width = 300;
  const height = 210;
  const plotLeft = 38;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const xMin = -2;
  const xMax = 2;
  const yMin = -1.6;
  const yMax = 1.6;
  const scaleX = (input: number) => plotLeft + ((input - xMin) / (xMax - xMin)) * (plotRight - plotLeft);
  const scaleY = (input: number) => plotBottom - ((input - yMin) / (yMax - yMin)) * (plotBottom - plotTop);
  const curve = Array.from({ length: 81 }, (_, index) => {
    const input = xMin + (index / 80) * (xMax - xMin);
    return `${scaleX(input).toFixed(1)},${scaleY(value(input)).toFixed(1)}`;
  }).join(' ');
  const tangentValue = (input: number) => value(x) + first(x) * (input - x);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：碗底与山顶</strong>
        <p>
          一阶导数告诉你脚下是平的（切线水平），二阶导数告诉你这是碗底（向上弯、局部最小）还是山顶（向下弯、局部最大）。
        </p>
      </div>
      <p>
        二阶导数（Second Derivative）是导数再次求导，描述斜率变化的快慢，也就是曲线的弯曲方向：f″ &gt; 0 时曲线向上弯（凸，如碗底），f″ &lt; 0 时向下弯（凹，如山顶）。多变量函数的所有二阶偏导组成海森矩阵（Hessian）。
      </p>
      <code className="formula">
        f″(x) = d/dx f′(x) · Hessian Hᵢⱼ = ∂²f / ∂xᵢ∂xⱼ
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="曲线一阶切线与二阶导数弯曲方向">
          <line x1={plotLeft} y1={scaleY(0)} x2={plotRight} y2={scaleY(0)} stroke="var(--border)" />
          <line x1={scaleX(0)} y1={plotTop} x2={scaleX(0)} y2={plotBottom} stroke="var(--border)" />
          <polyline points={curve} fill="none" stroke="var(--c1)" strokeWidth="2.4" />
          <line
            x1={scaleX(x - 0.7)}
            y1={scaleY(tangentValue(x - 0.7))}
            x2={scaleX(x + 0.7)}
            y2={scaleY(tangentValue(x + 0.7))}
            stroke="var(--accent)"
            strokeWidth="2.2"
          />
          <circle cx={scaleX(x)} cy={scaleY(value(x))} r="4.5" fill="var(--accent)" />
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x = {x.toFixed(2)}</span>
          <input type="range" min="-2" max="2" step="0.05" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
      </div>
      <div className="matrix-work">
        <span className="matrix-cell">∂²/∂x²</span>
        <span className="matrix-cell">∂²/∂x∂y</span>
        <span className="matrix-cell">∂²/∂y∂x</span>
        <span className="matrix-cell">∂²/∂y²</span>
      </div>
      <div className="basics-readout">
        <span>f(x) = {value(x).toFixed(3)}</span>
        <span>f′(x) = {first(x).toFixed(3)}</span>
        <span>f″(x) = {second(x).toFixed(3)}</span>
        <span>
          {second(x) > 0
            ? '向上弯（凸），曲率为正'
            : second(x) < 0
              ? '向下弯（凹），曲率为负'
              : '拐点，曲率为 0'}
        </span>
      </div>
    </article>
  );
}

function DerivativeCard() {
  const [x, setX] = useState(0.6);
  const value = (input: number): number => 0.25 * input ** 3 - input + 2;
  const slope = (input: number): number => 0.75 * input ** 2 - 1;
  const width = 300;
  const height = 210;
  const plotLeft = 36;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const xMin = -2;
  const xMax = 2;
  const yMin = -1;
  const yMax = 3.5;
  const scaleX = (input: number): number =>
    plotLeft + ((input - xMin) / (xMax - xMin)) * (plotRight - plotLeft);
  const scaleY = (input: number): number =>
    plotBottom - ((input - yMin) / (yMax - yMin)) * (plotBottom - plotTop);
  const curve = Array.from({ length: 81 }, (_, index) => {
    const input = xMin + (index / 80) * (xMax - xMin);
    return `${scaleX(input).toFixed(1)},${scaleY(value(input)).toFixed(1)}`;
  }).join(' ');
  const tangentStart = x - 0.7;
  const tangentEnd = x + 0.7;
  const tangentValue = (input: number): number => value(x) + slope(x) * (input - x);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：汽车速度表</strong>
        <p>
          路程-时间曲线上某一点的切线斜率，就是那一瞬间的速度；爬山时“高度对水平距离的斜率”就是眼前山坡有多陡。多变量时，偏导就是“只改变一个方向时坡有多陡”。
        </p>
      </div>
      <p>
        导数（Derivative）描述单变量函数在某一点的变化率，几何上就是曲线切线的斜率：输入稍微增加 Δx，输出大约增加 f′(x)·Δx。导数为正表示上升、为负表示下降、为 0 表示切线水平。
      </p>
      <code className="formula">
        f′(x) = lim Δx→0 (f(x+Δx) - f(x)) / Δx
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="函数曲线与切线斜率">
          <line x1={plotLeft} y1={scaleY(0)} x2={plotRight} y2={scaleY(0)} stroke="var(--border)" />
          <line x1={scaleX(0)} y1={plotTop} x2={scaleX(0)} y2={plotBottom} stroke="var(--border)" />
          <polyline points={curve} fill="none" stroke="var(--c1)" strokeWidth="2.4" />
          <line
            x1={scaleX(tangentStart)}
            y1={scaleY(tangentValue(tangentStart))}
            x2={scaleX(tangentEnd)}
            y2={scaleY(tangentValue(tangentEnd))}
            stroke="var(--accent)"
            strokeWidth="2.2"
          />
          <circle cx={scaleX(x)} cy={scaleY(value(x))} r="4.5" fill="var(--accent)" />
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x = {x.toFixed(2)}</span>
          <input type="range" min="-2" max="2" step="0.05" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>f(x) = {value(x).toFixed(3)}</span>
        <span>f′(x) = {slope(x).toFixed(3)}</span>
        <span>{slope(x) > 0 ? '上升' : slope(x) < 0 ? '下降' : '极值点附近'}</span>
      </div>
    </article>
  );
}

function PartialDerivativeCard() {
  const [x, setX] = useState(1.2);
  const [y, setY] = useState(1.5);
  const value = x * x + 2 * y;
  const partialX = 2 * x;
  const partialY = 2;
  const norm = Math.hypot(partialX, partialY) || 1;
  const arrowLength = 44;
  const px = 30 + x * 50;
  const py = 160 - y * 42;
  const ex = px + (partialX / norm) * arrowLength;
  const ey = py - (partialY / norm) * arrowLength;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：山坡各方向的坡度</strong>
        <p>
          站在山坡上，偏导数是“只朝东走时坡有多陡”和“只朝北走时坡有多陡”；梯度把两者合成一个箭头，指向最陡的上坡方向。
        </p>
      </div>
      <p>
        多变量函数有多个输入。对其中一个变量求导时，把其他变量当成常数，这叫偏导数（Partial Derivative）。把所有偏导数按变量顺序排成向量，就是梯度（Gradient），它指向函数上升最快的方向；负梯度则是下降最快的方向。
      </p>
      <code className="formula">
        f(x, y) = x² + 2y · ∂f/∂x = 2x · ∂f/∂y = 2 · ∇f = [2x, 2]
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 200" role="img" aria-label="二元函数平面上的点与梯度方向">
          {Array.from({ length: 6 }, (_, index) => (
            <line
              key={`vx-${index}`}
              x1={30 + index * 50}
              y1={20}
              x2={30 + index * 50}
              y2={180}
              stroke="var(--border)"
              strokeDasharray="3 4"
            />
          ))}
          {Array.from({ length: 4 }, (_, index) => (
            <line
              key={`hy-${index}`}
              x1={30}
              y1={30 + index * 42}
              x2={300}
              y2={30 + index * 42}
              stroke="var(--border)"
              strokeDasharray="3 4"
            />
          ))}
          <line x1={30} y1={160} x2={296} y2={160} stroke="var(--muted)" />
          <line x1={30} y1={20} x2={30} y2={180} stroke="var(--muted)" />
          <circle cx={px} cy={py} r="5" fill="var(--accent)" />
          <line x1={px} y1={py} x2={ex} y2={ey} stroke="var(--c2)" strokeWidth="2.6" />
          <polygon
            points={`${ex},${ey} ${ex - 7},${ey + 4} ${ex + 2},${ey + 9}`}
            fill="var(--c2)"
          />
          <text x={ex + 6} y={ey - 6} className="chart-tick" fill="var(--c2)">
            ∇f
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x = {x.toFixed(1)}</span>
          <input type="range" min="0" max="4" step="0.1" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>y = {y.toFixed(1)}</span>
          <input type="range" min="0" max="4" step="0.1" value={y} onChange={(event) => setY(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>f(x, y) = {value.toFixed(2)}</span>
        <span>∂f/∂x = 2x = {partialX.toFixed(2)}</span>
        <span>∂f/∂y = {partialY.toFixed(2)}</span>
        <span>∇f = [{partialX.toFixed(2)}, {partialY.toFixed(2)}]</span>
      </div>
    </article>
  );
}

function ChainRuleCard() {
  const [x, setX] = useState(1);
  const inner = x * x + 1;
  const output = 2 * inner + 3;
  const innerDerivative = 2 * x;
  const outerDerivative = 2;
  const totalDerivative = outerDerivative * innerDerivative;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：汇率换算</strong>
        <p>
          先把美元换成人民币（内层），再把人民币换成商品数量（外层）。美元变化 1 单位会让商品变化多少？答案是两层变化率的乘积。
        </p>
      </div>
      <p>
        复合函数就像流水线：输入 x 先经过内层函数 g 得到中间量 u，再经过外层函数 f 得到输出 y。链式法则（Chain Rule）告诉我们，整体导数等于“外层导数 × 内层导数”，局部变化率沿着链条逐层相乘。
      </p>
      <code className="formula">
        y = f(g(x)) · dy/dx = f′(u) · g′(x) · u = g(x)
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 130" role="img" aria-label="复合函数链式法则流程">
          <rect x="8" y="36" width="66" height="46" rx="9" fill="var(--surface-2)" stroke="var(--border)" />
          <text x="41" y="54" textAnchor="middle" className="chart-tick">输入 x</text>
          <text x="41" y="72" textAnchor="middle" className="chart-tick">{x.toFixed(1)}</text>
          <line x1="74" y1="59" x2="112" y2="59" stroke="var(--c1)" strokeWidth="2" />
          <text x="93" y="49" textAnchor="middle" className="chart-tick">g(x)</text>
          <rect x="112" y="36" width="76" height="46" rx="9" fill="var(--surface-2)" stroke="var(--c1)" />
          <text x="150" y="54" textAnchor="middle" className="chart-tick">u = x²+1</text>
          <text x="150" y="72" textAnchor="middle" className="chart-tick">{inner.toFixed(2)}</text>
          <line x1="188" y1="59" x2="226" y2="59" stroke="var(--c2)" strokeWidth="2" />
          <text x="207" y="49" textAnchor="middle" className="chart-tick">f(u)</text>
          <rect x="226" y="36" width="66" height="46" rx="9" fill="var(--surface-2)" stroke="var(--c2)" />
          <text x="259" y="54" textAnchor="middle" className="chart-tick">y = 2u+3</text>
          <text x="259" y="72" textAnchor="middle" className="chart-tick">{output.toFixed(2)}</text>
          <text x="93" y="100" textAnchor="middle" className="chart-tick">g′ = {innerDerivative.toFixed(1)}</text>
          <text x="207" y="100" textAnchor="middle" className="chart-tick">f′ = {outerDerivative.toFixed(1)}</text>
          <text x="150" y="121" textAnchor="middle" className="chart-tick">
            dy/dx = f′ · g′ = {totalDerivative.toFixed(1)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x = {x.toFixed(1)}（拖动改变输入）</span>
          <input type="range" min="-3" max="3" step="0.1" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>u = g(x) = {inner.toFixed(2)}</span>
        <span>y = f(u) = {output.toFixed(2)}</span>
        <span>g′(x) = {innerDerivative.toFixed(2)}</span>
        <span>f′(u) = {outerDerivative.toFixed(2)}</span>
        <span>dy/dx = {totalDerivative.toFixed(2)}</span>
      </div>
    </article>
  );
}

function IntegralCard() {
  const [upper, setUpper] = useState(2);
  const curve = (input: number) => input * input;
  const width = 300;
  const height = 200;
  const plotLeft = 34;
  const plotRight = 288;
  const plotTop = 16;
  const plotBottom = 168;
  const scaleX = (input: number) => plotLeft + (input / 4) * (plotRight - plotLeft);
  const scaleY = (input: number) => plotBottom - (curve(input) / 16) * (plotBottom - plotTop);
  const curvePoints = Array.from({ length: 81 }, (_, index) => {
    const input = (index / 80) * 4;
    return `${scaleX(input).toFixed(1)},${scaleY(curve(input)).toFixed(1)}`;
  }).join(' ');
  const areaPoints = [
    `${scaleX(0)},${scaleY(0)}`,
    ...Array.from({ length: 41 }, (_, index) => {
      const input = (index / 40) * upper;
      return `${scaleX(input).toFixed(1)},${scaleY(curve(input)).toFixed(1)}`;
    }),
    `${scaleX(upper)},${scaleY(0)}`,
  ].join(' ');
  const area = upper ** 3 / 3;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：随时间累积的路程</strong>
        <p>
          速度是路程的导数，路程是速度的积分。知道每一刻的速度曲线，把速度 × 微小时间累加，就得到总路程，这正是曲线下的面积。
        </p>
      </div>
      <p>
        积分（Integral）把无数个微小矩形面积累加起来，几何上表示曲线与横轴之间的面积。导数描述“瞬间变化率”，积分描述“累计总量”，两者互为逆运算，是连续概率密度求概率与期望的基础。
      </p>
      <code className="formula">
        ∫₀ᵇ x² dx = [x³/3]₀ᵇ = b³/3 · 当前 b = {upper.toFixed(1)}
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="曲线下方从 0 到 b 的积分面积">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--muted)" />
          <line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="var(--muted)" />
          <polygon points={areaPoints} fill="var(--c2)" opacity="0.3" />
          <polyline points={curvePoints} fill="none" stroke="var(--c1)" strokeWidth="2.4" />
          <line
            x1={scaleX(upper)}
            y1={scaleY(curve(upper))}
            x2={scaleX(upper)}
            y2={plotBottom}
            stroke="var(--accent)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <circle cx={scaleX(upper)} cy={scaleY(curve(upper))} r="4.5" fill="var(--accent)" />
          <text x={scaleX(upper) + 8} y={plotBottom - 6} className="chart-tick">b = {upper.toFixed(1)}</text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>b = {upper.toFixed(1)}</span>
          <input type="range" min="0.5" max="4" step="0.1" value={upper} onChange={(event) => setUpper(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>f(x) = x²</span>
        <span>b = {upper.toFixed(2)}</span>
        <span>f(b) = {(upper * upper).toFixed(2)}</span>
        <span>∫₀ᵇ x² dx = b³/3 = {area.toFixed(3)}</span>
      </div>
    </article>
  );
}


































































































































