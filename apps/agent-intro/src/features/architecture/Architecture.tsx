type StageKey = '感知层' | '决策层' | '行动层';

type Module = {
  name: string;
  tag: string;
  hint: string;
};

type AgentColumn = {
  variant: 'coding' | 'personal';
  tag: string;
  title: string;
  modules: Record<StageKey, Module[]>;
};

const STAGES: StageKey[] = ['感知层', '决策层', '行动层'];

const STAGE_CHANGES: Record<StageKey, string> = {
  感知层: '显式指令 → 多源事件',
  决策层: '会话任务 → 持久调度',
  行动层: '任务沙箱 → 用户级 Runtime',
};

const CODING: AgentColumn = {
  variant: 'coding',
  tag: 'Coding Agent',
  title: '交付可评审、可回滚的代码改动',
  modules: {
    感知层: [
      {
        name: '显式指令输入',
        tag: '输入',
        hint: '由用户或其他 Agent 显式发起任务或指令，作为任务触发入口',
      },
    ],
    决策层: [
      {
        name: '会话态',
        tag: '状态',
        hint: '状态只在当前任务会话内保留，结束即释放',
      },
      {
        name: '任务级 Agent Loop',
        tag: '核心',
        hint: '围绕单个任务运行的推理—工具—观察循环',
      },
      {
        name: '仓库级记忆',
        tag: '记忆',
        hint: '仓库上下文、规范与历史，只在仓库范围内复用',
      },
    ],
    行动层: [
      {
        name: '本地或云端任务沙箱',
        tag: '运行位置',
        hint: '可运行在本地开发机，也可运行在云端独立沙箱',
      },
      {
        name: '任务沙箱 / 工作区',
        tag: '工作环境',
        hint: '执行代码与命令的隔离工作区；沙箱可随任务销毁，代码变更需显式提交',
      },
      {
        name: '单用户 · 任务级隔离',
        tag: '隔离',
        hint: '单用户环境内，每个任务使用独立沙箱，互不影响',
      },
    ],
  },
};

const PERSONAL: AgentColumn = {
  variant: 'personal',
  tag: 'Personal Agent',
  title: '持续推进跨应用的真实事务',
  modules: {
    感知层: [
      {
        name: '显式指令输入',
        tag: '输入',
        hint: '由用户或其他 Agent 显式发起任务或指令',
      },
      {
        name: '连接器接入 + 事件总线',
        tag: '输入',
        hint: '接入邮件、日历、工作群等外部服务，并订阅事件',
      },
    ],
    决策层: [
      {
        name: '持久态',
        tag: '状态',
        hint: '状态跨会话持久保存，任务可暂停、恢复、重试',
      },
      {
        name: '多任务级 Agent Loop',
        tag: '核心',
        hint: '围绕多个并行或后台任务运行推理—工具—观察循环，可切换与恢复',
      },
      {
        name: '个性化记忆',
        tag: '记忆',
        hint: '跨应用保存的偏好、关系、重要日期与历史目标',
      },
      {
        name: '持久状态机 + 调度器',
        tag: '编排',
        hint: '编排长任务与后台任务，支持定时与事件触发',
      },
    ],
    行动层: [
      {
        name: '通常运行于云端独立实例',
        tag: '运行位置',
        hint: '常见形态是为用户独立部署或调度的云实例，也可端云协同',
      },
      {
        name: '每用户隔离 Runtime',
        tag: '工作环境',
        hint: '长期存在的个人工作环境，含浏览器、文件与后台进程，也可休眠后按需唤醒',
      },
      {
        name: '多用户 · 用户级隔离',
        tag: '隔离',
        hint: '多用户环境下，不同用户的运行环境与数据完全隔离',
      },
      {
        name: '凭证代理 + 连接器网关',
        tag: '凭证',
        hint: '凭证由代理保管并代填，连接器请求统一经网关转发',
      },
    ],
  },
};

function AgentHead({ column }: { column: AgentColumn }) {
  return (
    <div className={`arch-matrix__col arch-matrix__col--${column.variant}`}>
      <span className="arch-matrix__tag">{column.tag}</span>
      <h3>{column.title}</h3>
    </div>
  );
}

function Chip({ module, kind }: { module: Module; kind: 'shared' | 'coding' | 'personal' }) {
  return (
    <span className={`arch-matrix__chip is-${kind}`} data-hint={module.hint} tabIndex={0}>
      <em className="arch-matrix__chip-tag">{module.tag}</em>
      <span className="arch-matrix__chip-name">{module.name}</span>
    </span>
  );
}

export function Architecture() {
  return (
    <>
      <div className="arch-legend">
        <span className="arch-legend__note">悬停或聚焦模块查看说明</span>
      </div>

      <div className="arch-matrix">
        <div className="arch-matrix__head">
          <div className="arch-matrix__corner">维度</div>
          <AgentHead column={CODING} />
          <AgentHead column={PERSONAL} />
        </div>

        {STAGES.map((stage, index) => {
          const sharedNames = new Set(
            CODING.modules[stage]
              .filter((codingItem) =>
                PERSONAL.modules[stage].some((personalItem) => personalItem.name === codingItem.name),
              )
              .map((item) => item.name),
          );
          const codingModules = [...CODING.modules[stage]].sort(
            (a, b) => Number(sharedNames.has(b.name)) - Number(sharedNames.has(a.name)),
          );
          const personalModules = [...PERSONAL.modules[stage]].sort(
            (a, b) => Number(sharedNames.has(b.name)) - Number(sharedNames.has(a.name)),
          );

          return (
            <div className="arch-matrix__row" key={stage}>
              <div className="arch-matrix__dim">
                <span>0{index + 1}</span>
                <h4>{stage}</h4>
                <p className="arch-matrix__change">{STAGE_CHANGES[stage]}</p>
              </div>

              <div
                className="arch-matrix__cell arch-matrix__cell--coding"
                data-agent="Coding Agent"
              >
                {codingModules.map((module) => (
                  <Chip
                    key={module.name}
                    module={module}
                    kind={sharedNames.has(module.name) ? 'shared' : 'coding'}
                  />
                ))}
              </div>

              <div
                className="arch-matrix__cell arch-matrix__cell--personal"
                data-agent="Personal Agent"
              >
                {personalModules.map((module) => (
                  <Chip
                    key={module.name}
                    module={module}
                    kind={sharedNames.has(module.name) ? 'shared' : 'personal'}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
