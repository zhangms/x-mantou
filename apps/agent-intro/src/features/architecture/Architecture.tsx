type StageKey = '感知' | '决策' | '行动';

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

const STAGES: StageKey[] = ['感知', '决策', '行动'];

const STAGE_CHANGES: Record<StageKey, string> = {
  感知: '单源输入 → 显式指令 + 多源事件',
  决策: '会话任务 → 持久态 + 个性化记忆',
  行动: '任务沙箱 → 每用户 Runtime',
};

const CODING: AgentColumn = {
  variant: 'coding',
  tag: 'Coding Agent',
  title: '交付可评审、可回滚的代码改动',
  modules: {
    感知: [
      {
        name: '显式指令输入',
        tag: '输入',
        hint: '由用户或其他 Agent 显式发起任务或指令，作为任务触发入口',
      },
    ],
    决策: [
      {
        name: 'Agent Loop',
        tag: '核心',
        hint: '围绕单个任务运行的推理—工具—观察循环',
      },
      {
        name: '会话态',
        tag: '状态',
        hint: '状态只在当前任务会话内保留，结束即释放',
      },
      {
        name: '仓库级记忆',
        tag: '记忆',
        hint: '仓库上下文、规范与历史，只在仓库范围内复用',
      },
    ],
    行动: [
      {
        name: '任务沙箱 / 工作区',
        tag: '环境',
        hint: '执行代码与命令的隔离工作区，代码变更需显式提交',
      },
      {
        name: '代码 / 命令工具',
        tag: '执行',
        hint: '在任务沙箱内调用 Shell、文件与代码工具，执行后回写观察结果',
      },
      {
        name: '任务级沙箱编排',
        tag: '调度',
        hint: '按任务创建与销毁沙箱，按需启动、优先冷启动速度，常规 K8s 编排即可覆盖',
      },
      {
        name: '单用户 · 任务级隔离',
        tag: '隔离',
        hint: '单用户环境内，每个任务使用独立沙箱，互不影响',
      },
      {
        name: '临时工作区',
        tag: '数据',
        hint: '工作区随任务销毁，状态不跨会话保留，代码变更需显式提交',
      },
    ],
  },
};

const PERSONAL: AgentColumn = {
  variant: 'personal',
  tag: 'Personal Agent',
  title: '持续推进跨应用的真实事务',
  modules: {
    感知: [
      {
        name: '显式指令输入',
        tag: '输入',
        hint: '由用户或其他 Agent 显式发起任务或指令，作为任务触发入口',
      },
      {
        name: '多源事件输入：连接器 + 事件总线',
        tag: '输入',
        hint: '邮件、日历、工作群等多源事件持续接入，由连接器与事件总线汇聚后投递到用户 Runtime',
      },
    ],
    决策: [
      {
        name: 'Agent Loop',
        tag: '核心',
        hint: 'Runtime 内置完整 Agent Loop，所有用户推理任务都在 Runtime 内执行',
      },
      {
        name: '持久态',
        tag: '状态',
        hint: '跨会话持久保存，任务可暂停、恢复、重试',
      },
      {
        name: '个性化记忆',
        tag: '记忆',
        hint: '跨应用保存偏好、关系、重要日期与历史目标',
      },
    ],
    行动: [
      {
        name: '每用户 Runtime',
        tag: '环境',
        hint: '容器 / microVM 隔离，按用户长期存在，可休眠唤醒',
      },
      {
        name: '内置工具 + 连接器工具',
        tag: '执行',
        hint: 'Shell · 文件 · 浏览器 · 后台任务；通过连接器服务获取连接器工具，如查询机票',
      },
      {
        name: '集群管理 + 调度层',
        tag: '调度',
        hint: '集群管理层（K8s 节点编排、预热池、弹性伸缩、故障迁移）+ Runtime 调度器（不存在则创建 / 快照恢复）+ 定时任务调度器（Cron / 延迟队列 / 时间轮）',
      },
      {
        name: '多用户 · 用户级隔离',
        tag: '隔离',
        hint: '多租户数据与凭证隔离，凭证由连接器服务统一管理',
      },
      {
        name: '快照存储',
        tag: '数据',
        hint: '保存 Runtime 内存 / 文件 / 进程快照，用于快照恢复与唤醒',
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
