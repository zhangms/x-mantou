import { useState } from 'react';

export function ShapesCard() {
  const [cell, setCell] = useState(0);
  const [reshapeMode, setReshapeMode] = useState(0);
  const values = [1, 2, 3, 4, 5, 6];
  const reshapeOptions = [
    { label: '(2, 3) 矩阵', shape: '(2, 3)', columns: 3 },
    { label: '(3, 2) 矩阵', shape: '(3, 2)', columns: 2 },
    { label: '(6,) 向量', shape: '(6,)', columns: 6 },
  ];
  const reshapeTarget = reshapeOptions[reshapeMode] ?? reshapeOptions[0];
  const left = [
    [1, 2],
    [3, 4],
  ];
  const right = [
    [5, 6],
    [7, 8],
  ];
  const result = left.map((row) =>
    right[0].map((_, columnIndex) =>
      row.reduce(
        (sum, value, inner) => sum + value * right[inner][columnIndex],
        0,
      ),
    ),
  );
  const row = Math.floor(cell / 2);
  const column = cell % 2;
  const shapes = [
    { name: '标量', english: 'Scalar', shape: '()', note: '一个数 · 0 维', blocks: 1, columns: 1 },
    { name: '向量', english: 'Vector', shape: '(3,)', note: '一列 3 个数 · 1 维', blocks: 3, columns: 3 },
    { name: '矩阵', english: 'Matrix', shape: '(2, 3)', note: '2 行 3 列 · 2 维', blocks: 6, columns: 3 },
    { name: '张量', english: 'Tensor', shape: '(2, 3, 4)', note: '2 层 × 3 行 × 4 列 · 3 维', blocks: 24, columns: 4 },
  ];
  return (
    <article className="basics-card">
      <p>
        机器学习里的数据都是成组存放的数字：一个数是标量（Scalar），一列数是向量（Vector），二维表格是矩阵（Matrix），更高维就是张量（Tensor）。做矩阵乘法（Matrix Multiplication）时，左矩阵的列数必须等于右矩阵的行数，结果的形状是 “行 × 列”。
      </p>
      <div className="basics-example">
        <strong>生活例子：水果店结账</strong>
        <p>
          苹果 3 元/斤、香蕉 2 元/斤、葡萄 5 元/斤。三位顾客分别买了 (2,1,0)、(0,3,1)、(1,0,2) 斤，把购买量排成矩阵乘价格向量，一次算出三人分别花费 8、11、13 元。
        </p>
        <div className="matrix-equation" role="img" aria-label="三行购买量矩阵乘以价格向量等于三行总价向量">
          <div className="matrix-bracket">
            <div className="matrix-grid matrix-grid-3">
              {[2, 1, 0, 0, 3, 1, 1, 0, 2].map((value, index) => (
                <span className="matrix-cell" key={`fruit-a-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <span className="matrix-op">×</span>
          <div className="matrix-bracket">
            <div className="matrix-vector">
              {[3, 2, 5].map((value, index) => (
                <span className="matrix-cell" key={`fruit-x-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <span className="matrix-op">=</span>
          <div className="matrix-bracket">
            <div className="matrix-vector">
              {[8, 11, 13].map((value, index) => (
                <span className="matrix-cell matrix-cell-result" key={`fruit-y-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <code className="formula">(m × k) · (k × n) = (m × n)</code>
      <div className="shape-diagram">
        {shapes.map((shape) => (
          <div className="shape-item" key={shape.name}>
            <span className="shape-name">
              {shape.name} <em>{shape.english}</em>
            </span>
            <span className="shape-code">{shape.shape}</span>
            <span
              className="shape-blocks"
              style={{ gridTemplateColumns: `repeat(${shape.columns}, 9px)` }}
              aria-hidden="true"
            >
              {Array.from({ length: shape.blocks }, (_, index) => (
                <i key={index} />
              ))}
            </span>
            <span className="shape-caption">{shape.note}</span>
          </div>
        ))}
      </div>
      <div className="matrix-work">
        <div>
          <span className="matrix-label">A (2×2)</span>
          <div className="matrix-grid">
            {left.flatMap((rowValues, rowIndex) =>
              rowValues.map((value, columnIndex) => (
                <span
                  key={`a-${rowIndex}-${columnIndex}`}
                  className={
                    rowIndex === row ? 'matrix-cell matrix-cell-active' : 'matrix-cell'
                  }
                >
                  {value}
                </span>
              )),
            )}
          </div>
        </div>
        <span className="matrix-op">×</span>
        <div>
          <span className="matrix-label">B (2×2)</span>
          <div className="matrix-grid">
            {right.flatMap((rowValues, rowIndex) =>
              rowValues.map((value, columnIndex) => (
                <span
                  key={`b-${rowIndex}-${columnIndex}`}
                  className={
                    columnIndex === column ? 'matrix-cell matrix-cell-active' : 'matrix-cell'
                  }
                >
                  {value}
                </span>
              )),
            )}
          </div>
        </div>
        <span className="matrix-op">=</span>
        <div>
          <span className="matrix-label">C (2×2)</span>
          <div className="matrix-grid">
            {result.flatMap((rowValues, rowIndex) =>
              rowValues.map((value, columnIndex) => (
                <span
                  key={`c-${rowIndex}-${columnIndex}`}
                  className={
                    rowIndex === row && columnIndex === column
                      ? 'matrix-cell matrix-cell-result'
                      : 'matrix-cell'
                  }
                >
                  {value}
                </span>
              )),
            )}
          </div>
        </div>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>选择结果 C 的格子</span>
          <select value={cell} onChange={(event) => setCell(Number(event.target.value))}>
            <option value={0}>C[1][1]</option>
            <option value={1}>C[1][2]</option>
            <option value={2}>C[2][1]</option>
            <option value={3}>C[2][2]</option>
          </select>
        </label>
      </div>
      <div className="basics-readout">
        <span>
          C[{row + 1}][{column + 1}] = A 第 {row + 1} 行 · B 第 {column + 1} 列 ={' '}
          {result[row][column]}
        </span>
      </div>
      <div className="basics-example">
        <strong>维度、轴与索引（Rank, Axis & Indexing）</strong>
        <p>
          形状（Shape）用元组写出每一维的长度；元组的长度叫维度或阶（Rank / ndim），每个位置叫轴（Axis），从 0 开始编号。二维矩阵 X 的元素写作 X[i, j]，表示第 i 行第 j 列。常见张量：文本一批 (32, 16, 128) 表示 32 句话 × 每句 16 个词 × 词向量 128 维；图像 (32, 3, 224, 224) 表示 32 张图 × 3 通道 × 高 × 宽；视频 (8, 16, 3, 224, 224) 在最前面再加时间维。
        </p>
        <div className="shape-facts">
          <span>Scalar 标量：0 维</span>
          <span>Vector 向量：1 维</span>
          <span>Matrix 矩阵：2 维</span>
          <span>Tensor 张量：3 维及以上</span>
        </div>
        <figure className="basics-figure">
          <svg viewBox="0 0 320 150" role="img" aria-label="三维张量的三个轴：batch、seq、dim">
            <rect x="10" y="10" width="300" height="130" rx="10" fill="none" stroke="var(--accent)" strokeDasharray="4 4" />
            <text x="20" y="28" className="chart-tick">
              Axis 0 · Batch = 32
            </text>
            <rect x="28" y="36" width="266" height="92" rx="8" fill="var(--surface)" stroke="var(--c1)" />
            <text x="38" y="53" className="chart-tick">
              Axis 1 · Seq = 16
            </text>
            <rect x="46" y="60" width="230" height="56" rx="7" fill="var(--surface-2)" stroke="var(--c2)" />
            <text x="56" y="76" className="chart-tick">
              Axis 2 · Dim = 128
            </text>
            <g fill="var(--c1)" opacity="0.75">
              {Array.from({ length: 12 }, (_, index) => (
                <rect key={index} x={56 + index * 17} y={86} width="11" height="16" rx="3" />
              ))}
            </g>
          </svg>
        </figure>
        <div className="basics-readout">
          <span>索引示例 X[0, 3, 56] = 第 1 句话 · 第 4 个词 · 第 57 个特征</span>
        </div>
      </div>
      <div className="basics-example">
        <strong>转置（Transpose）：行列互换</strong>
        <p>
          转置把矩阵的第 i 行变成第 i 列，形状 (m, n) 变成 (n, m)。它满足 (Aᵀ)ᵀ = A，以及矩阵乘积的转置 (A·B)ᵀ = Bᵀ·Aᵀ；注意力里的 Q·Kᵀ 就是用转置让 K 的列和 Q 的行对齐。
        </p>
        <div className="matrix-work">
          <div>
            <span className="matrix-label">X (2×3)</span>
            <div className="matrix-grid matrix-grid-3">
              {[1, 2, 3, 4, 5, 6].map((value, index) => (
                <span className="matrix-cell" key={`transpose-x-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <span className="matrix-op">→</span>
          <div>
            <span className="matrix-label">Xᵀ (3×2)</span>
            <div className="matrix-grid">
              {[1, 4, 2, 5, 3, 6].map((value, index) => (
                <span className="matrix-cell matrix-cell-result" key={`transpose-t-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="basics-example">
        <strong>广播（Broadcasting）：自动扩展维度</strong>
        <p>
          两个形状不同的张量做运算时，从最右边的轴开始对齐；长度为 1 或缺失的轴会被复制扩展。矩阵 (2, 3) 加上向量 (3,) 时，向量会加到矩阵的每一行；但 (2, 3) 与 (2,) 最右维 3 和 2 不匹配，不能广播。
        </p>
        <div className="matrix-work">
          <div>
            <span className="matrix-label">(2×3)</span>
            <div className="matrix-grid matrix-grid-3">
              {[1, 2, 3, 4, 5, 6].map((value, index) => (
                <span className="matrix-cell" key={`broadcast-x-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <span className="matrix-op">+</span>
          <div>
            <span className="matrix-label">(3,)</span>
            <div className="matrix-vector">
              {[10, 20, 30].map((value, index) => (
                <span className="matrix-cell" key={`broadcast-b-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <span className="matrix-op">=</span>
          <div>
            <span className="matrix-label">(2, 3)</span>
            <div className="matrix-grid matrix-grid-3">
              {[11, 22, 33, 14, 25, 36].map((value, index) => (
                <span className="matrix-cell matrix-cell-result" key={`broadcast-y-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>
        <code className="formula">(2, 3) + (3,) → (2, 3) · 从右对齐，长度为 1 的维度自动扩展</code>
      </div>
      <div className="basics-example">
        <strong>变形（Reshape / Flatten）：换个形状看同一组数</strong>
        <p>
          变形只改变维度的排列，不改变元素总数和内存中的行优先（Row-major）顺序；Flatten 就是把高维张量拉平成一条一维向量，常见于卷积层到全连接层之间。
        </p>
        <div className="matrix-work">
          <div>
            <span className="matrix-label">原形状 (2, 3)</span>
            <div className="matrix-grid matrix-grid-3">
              {values.map((value, index) => (
                <span className="matrix-cell" key={`reshape-origin-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <span className="matrix-op">→</span>
          <div>
            <span className="matrix-label">重塑为 {reshapeTarget.shape}</span>
            <div
              className="matrix-grid"
              style={{ gridTemplateColumns: `repeat(${reshapeTarget.columns}, 34px)` }}
            >
              {values.map((value, index) => (
                <span className="matrix-cell matrix-cell-result" key={`reshape-target-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="basics-controls">
          <label className="basics-control">
            <span>目标形状 Target Shape</span>
            <select
              value={reshapeMode}
              onChange={(event) => setReshapeMode(Number(event.target.value))}
            >
              {reshapeOptions.map((option, index) => (
                <option key={option.shape} value={index}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="basics-readout">
          <span>元素总数 = 2 × 3 = 6，变形前后保持不变</span>
        </div>
      </div>
      <div className="basics-example">
        <strong>逐元素运算 vs 矩阵乘法</strong>
        <p>
          逐元素乘法（Element-wise Product）记作 A ⊙ B，要求两边形状相同或可广播，逐格相乘；矩阵乘法（Matrix Multiplication）记作 A · B，要求左列数等于右行数，结果每个元素是行与列的点积。
        </p>
        <code className="formula">A ⊙ B：同形状逐格相乘 · A · B：内维对齐做行与列点积</code>
        <div className="matrix-work">
          <div>
            <span className="matrix-label">A ⊙ B 逐元素</span>
            <div className="matrix-grid">
              {[5, 12, 21, 32].map((value, index) => (
                <span className="matrix-cell" key={`elementwise-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <div>
            <span className="matrix-label">A · B 矩阵乘法</span>
            <div className="matrix-grid">
              {[19, 22, 43, 50].map((value, index) => (
                <span className="matrix-cell matrix-cell-result" key={`matmul-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="basics-readout">
        <span>向量范数 L1 Norm: ‖[3,4]‖₁ = 7</span>
        <span>L2 Norm: ‖[3,4]‖₂ = 5</span>
        <span>元素总数 = 各维长度相乘</span>
      </div>
    </article>
  );
}
