import { verifyTicketOutcome } from "./outcome"
import type { TicketOutcome, TicketReceipt, TicketRequest } from "./outcome"

const request: TicketRequest = Object.freeze({
  orderId: "A100",
  operationId: "op-1",
})
const created = { ...request, kind: "created", ticketId: "T001" } as const
const rejected = { ...request, kind: "rejected", reason: "审批已过期" } as const

const cases: Array<[string, TicketReceipt | null, TicketOutcome]> = [
  ["回执匹配", created, { status: "confirmed", ticketId: "T001" }],
  [
    "同一订单的新申请",
    { ...created, operationId: "op-2", ticketId: "T002" },
    { status: "unknown" },
  ],
  ["订单错配", { ...created, orderId: "A101" }, { status: "unknown" }],
  ["超时无回执", null, { status: "unknown" }],
  ["明确拒绝本次操作", rejected, { status: "failed", reason: "审批已过期" }],
  [
    "拒绝的是另一次操作",
    { ...rejected, operationId: "op-3" },
    { status: "unknown" },
  ],
  ["回执拒绝kind错配", rejected, { status: "failed", reason: "审批已过期" }],
  ["未知错误", { ...rejected, kind: "created" }, { status: "unknown" }],
]

// 第 02 课接入 Vitest 前，先用独立脚本检查返回值和字段。
let failed = 0
for (const [name, receipt, expected] of cases) {
  try {
    const actual = verifyTicketOutcome(
      request,
      receipt && Object.freeze(receipt),
    )
    const entries = Object.entries(expected)
    if (
      Object.keys(actual).length !== entries.length ||
      !entries.every(
        ([key, value]) =>
          Object.hasOwn(actual, key) && Reflect.get(actual, key) === value,
      )
    ) {
      throw new Error(
        `期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`,
      )
    }
    console.log("PASS", name)
  } catch (error) {
    failed++
    console.error("FAIL", name, error instanceof Error ? error.message : error)
  }
}
if (failed) throw new Error(`${failed}/${cases.length} 项未通过`)
