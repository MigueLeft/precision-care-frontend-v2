export interface PaymentAllocationInput {
  paymentPlan: 'total' | 'partial'
  currency: 'usd' | 'bs' | 'mixed'
  amountUsd: number
  usdPart: number
  rate: number | null
  adjustBs: boolean
  overrideBs: number | null
}
export const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100

export function calculatePaymentAllocation(input: PaymentAllocationInput, balance: number) {
  const targetUsd = input.paymentPlan === 'total' ? balance : input.amountUsd
  const usdAmount = input.currency === 'usd' ? targetUsd : input.currency === 'mixed' ? input.usdPart : 0
  const bsPortionUsd = input.currency === 'usd' ? 0 : Math.max(0, roundMoney(targetUsd - usdAmount))
  const calculatedBs = input.rate ? roundMoney(bsPortionUsd * input.rate) : 0
  const bsAmount = input.currency === 'usd' ? 0 : input.adjustBs ? input.overrideBs ?? calculatedBs : calculatedBs
  const creditedUsd = roundMoney(usdAmount + (input.rate ? bsAmount / input.rate : 0))
  return { targetUsd, usdAmount, bsAmount, bsPortionUsd, calculatedBs, creditedUsd, remainingUsd: roundMoney(balance - creditedUsd), needsRate: bsPortionUsd > 0 || bsAmount > 0 }
}
