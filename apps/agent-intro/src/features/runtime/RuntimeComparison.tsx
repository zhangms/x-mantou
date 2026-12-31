type TableEntry = {
  tag: string;
  name: string;
};

type RuntimeRow = {
  index: string;
  title: string;
  change: string;
  coding: TableEntry[];
  personal: TableEntry[];
};

const ROWS: RuntimeRow[] = [
  {
    index: '01',
    title: '网络与连接器',
    change: '短连接 → 长连接订阅',
    coding: [
      { tag: '连接形态', name: '按任务建立连接，任务结束即断开' },
      { tag: '凭证', name: '任务级临时凭证' },
    ],
    personal: [
      {
        tag: '连接形态',
        name: '大规模长连接与事件订阅，显著增加复杂度与运维成本',
      },
      { tag: '凭证', name: '连接器凭证需定期更新与重新授权，管理更复杂' },
    ],
  },
  {
    index: '02',
    title: '资源与调度',
    change: '按需启停 → 弹性常驻',
    coding: [
      { tag: '规模', name: '少量并行任务' },
      { tag: '调度', name: '按需启动，优先冷启动速度' },
      { tag: '资源', name: '按任务限制资源，临时分配配额' },
    ],
    personal: [
      { tag: '规模', name: '百万级用户规模下的常驻与突发混合负载' },
      { tag: '调度', name: '预热、快照恢复、秒级弹性、跨节点调度' },
      { tag: '资源', name: '资源利用率与成本更难平衡' },
    ],
  },
  {
    index: '03',
    title: '隔离与运行形态',
    change: '任务沙箱 → 每用户 Runtime',
    coding: [
      { tag: '隔离边界', name: '单用户 · 任务级沙箱' },
      { tag: '生命周期', name: '随任务创建与销毁' },
      { tag: '状态', name: '隔离工作区可临时挂载，代码变更显式提交' },
      { tag: '安全目标', name: '防止单次代码执行越权' },
    ],
    personal: [
      { tag: '隔离边界', name: '多租户 · 每用户独立 Runtime' },
      { tag: '生命周期', name: '百万级用户规模，可常驻或休眠唤醒，支持后台任务' },
      { tag: '状态', name: '持久卷 + 快照，跨会话保留' },
      { tag: '安全目标', name: '租户数据、网络与凭证强隔离' },
    ],
  },
];

function Chip({ entry, kind }: { entry: TableEntry; kind: 'coding' | 'personal' }) {
  return (
    <span className={`arch-matrix__chip is-${kind}`}>
      <em className="arch-matrix__chip-tag">{entry.tag}</em>
      <span className="arch-matrix__chip-name">{entry.name}</span>
    </span>
  );
}

export function RuntimeComparison() {
  return (
    <div className="arch-matrix runtime-matrix">
      <div className="arch-matrix__head">
        <div className="arch-matrix__corner">对比维度</div>
        <div className="arch-matrix__col arch-matrix__col--coding">
          <span className="arch-matrix__tag">Coding Agent</span>
          <h3>任务级短沙箱</h3>
        </div>
        <div className="arch-matrix__col arch-matrix__col--personal">
          <span className="arch-matrix__tag">Personal Agent</span>
          <h3>每用户 Runtime</h3>
        </div>
      </div>

      {ROWS.map((row) => (
        <div className="arch-matrix__row" key={row.index}>
          <div className="arch-matrix__dim">
            <span>{row.index}</span>
            <h4>{row.title}</h4>
            <p className="arch-matrix__change">{row.change}</p>
          </div>

          <div className="arch-matrix__cell arch-matrix__cell--coding" data-agent="Coding Agent">
            {row.coding.map((entry) => (
              <Chip key={entry.tag} entry={entry} kind="coding" />
            ))}
          </div>

          <div
            className="arch-matrix__cell arch-matrix__cell--personal"
            data-agent="Personal Agent"
          >
            {row.personal.map((entry) => (
              <Chip key={entry.tag} entry={entry} kind="personal" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
