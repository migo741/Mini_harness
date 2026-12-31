# 调研与决策记录

工作区日期 2026-12-31。以下是备课依据，链接指向动态资料。实现时重新核对对应版本并锁定依赖。岗位只作样本，不能据此推断整个行业或职级。

## 一手资料与课程应用

- [Codex Agent Loop](https://openai.com/index/unrolling-the-codex-agent-loop/) 讨论模型、工具和输入的循环。[OpenAI Harness Engineering](https://openai.com/index/harness-engineering/) 还讨论仓库、工具和反馈环境。Forge 把运行库与工程配套分开交付。
- [Agents SDK JS](https://openai.github.io/openai-agents-js/guides/running-agents/) 可对照最大轮次、工具与最终输出。[Pi 循环源码](https://github.com/earendil-works/pi/blob/main/packages/agent/src/agent-loop.ts) 中可追踪 runLoop、executeToolCalls、signal 和事件。第 30 课固定当时源码提交做对照，前期自行实现。
- Anthropic 的[工作流和 Agent](https://www.anthropic.com/engineering/building-effective-agents)用于讨论何处需要动态选择。[上下文工程](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)与[长任务 Harness](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)启发我们把模型视图和可接续的进度分开。[评测文章](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)区分轨迹与实际环境结果。
- LangGraph 的[持久化](https://docs.langchain.com/oss/javascript/langgraph/persistence)、[检查点](https://docs.langchain.com/oss/javascript/langgraph/checkpointers)与[恢复和幂等](https://docs.langchain.com/oss/python/langgraph/functional-api)说明重放可能再次执行步骤。最后一项仅参考原理，不移植 Python 接口。
- [MCP 规范](https://modelcontextprotocol.io/specification/latest)和[官方 TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)当前分别指向 2026-07-28 与 v2 稳定线。第 23 课按实际版本核对客户端、服务端包与传输，避免混用 v1 示例。
- [商汤 Agent Harness 岗位](https://hr-jobs.sensetime.com/edu/position/7659705475663038746/detail)涉及任务环境、工具调用和实验分析。[OpenAI Codex Agents](https://openai.com/careers/ai-systems-engineer-codex-agents-san-francisco/)与[API Agents](https://openai.com/careers/software-engineer-api-agents-san-francisco/)涉及评测与可靠服务。课程覆盖这些工程能力，模型训练和多智能体平台不在主线。

## 本项目选择与调整

|决定|收益与代价|如何复核|
|---|---|---|
|[Node LTS](https://nodejs.org/en/about/previous-releases) 优先 26，TypeScript strict、pnpm、Git、Vitest 与 CI|本机 20.19.5 已 EOL。锁版本增加维护，降低环境差异。运行时仍须校验|第 02 课先验证兼容性和干净安装，必要时用仍受支持的 24|
|原生 Promise、AsyncIterable、AbortSignal|能看清调度、背压和释放，需自行处理竞态。早期不引入封装循环的框架|取消与慢消费者测试|
|先 FakeModel，再按可用条件选择 DeepSeek 或 OpenAI 官方 API|脚本便于复现但不能估计真实选择能力。适配层增加映射测试|离线和真机证据分列，接入前核对官方接口|
|Zod 与 JSON Schema，显式注册|避免手写重复校验，需处理供应商支持子集|坏参数零调用，协议往返|
|SQLite 单机事务，暂缓 PostgreSQL|易做崩溃实验，写并发和跨机能力有限|并发写与恢复测试，实测瓶颈后再迁移|
|Fastify 与 SSE，后期加 MCP、Docker|单向推送足够，客户端命令走 HTTP。要处理补发、子进程和卷|断线重连、清洁启动和外部进程测试|
|先事件契约，后 Pino、OpenTelemetry|初期少依赖，后期能关联多层耗时，需控制敏感字段和采样|回放与故障定位|
|把预算与只读限制提前到 04，审批完成才开放写|避免教学中的失控循环与未授权写。模拟接口逐步转为本地服务|第 05、20 课独立故障验收|

上下文压缩、工具描述改动、并发提速均为待测假设。每次引入新依赖要记录已有问题、最简单的替代方案、维护成本和验证结果。
