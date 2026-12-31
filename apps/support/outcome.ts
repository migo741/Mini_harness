export type TicketRequest = {
  readonly orderId: string
  readonly operationId: string
}

// 来自可信业务服务，已完成结构校验。rejected 表示明确拒绝且没有写入。
export type TicketReceipt = TicketRequest &
  (
    | { readonly kind: "created"; readonly ticketId: string }
    | { readonly kind: "rejected"; readonly reason: string }
  )

export type TicketOutcome =
  | { status: "confirmed"; ticketId: string }
  | { status: "failed"; reason: string }
  | { status: "unknown" }

// 第 01 课。回执缺失时传 null。模型文案单独保存，不作为判定依据。
export function verifyTicketOutcome(
  request: TicketRequest,
  receipt: TicketReceipt | null,
): TicketOutcome {
  // TODO 由你实现。只用入参做判断，不发送请求或修改数据。
  if (!receipt) {
    return {
      status: "unknown",
    }
  }
  const successMark =
    request.orderId === receipt.orderId &&
    request.operationId === receipt.operationId
  if (successMark) {
    if (receipt.kind === "created") {
      return {
        status: "confirmed",
        ticketId: receipt.ticketId,
      }
    }

    if (receipt.kind === "rejected") {
      return {
        status: "failed",
        reason: receipt.reason,
      }
    }
  }
  return {
    status: "unknown",
  }
}
