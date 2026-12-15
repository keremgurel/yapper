# Payments and renewals

[Support guide](../README.md) · [published terms](../../src/app/terms/page.tsx) and [billing events](../../src/app/api/stripe/webhook/route.ts)

## “I didn’t expect another charge”

Ask which outcome they want only if unclear. Stopping renewal, returning a payment and ending access are separate actions. Check the precise charge, currency and tax, request time, prior refunds and provider disputes. If a dispute or refund is pending, stop and reconcile before any second attempt.

Verify the plan, [checkout](../../src/app/api/billing/checkout/route.ts), payment state, access and credit history. Check which provider processed the purchase. Separate an unused allowance, a duplicated payment and an unsuccessful job.

The published terms describe discretionary refunds subject to applicable requirements. Escalate exceptions for a decision. Do not assume a failed export automatically qualifies for cash or that unused credits convert to cash.

**While checking**

> I’m sorry that renewal caught you by surprise. I’ll check the payment and whether another renewal is scheduled. I’ll update you by [agreed time].

**Only after all stated outcomes are verified**

> I’ve refunded [amount and currency] to your original payment method. Your subscription won’t renew. [Explain when access ends if relevant.]

## When the standard guarantee does not apply

Check for a billing error or service failure first. Explain the deciding fact without reciting the whole policy. Escalate a reasonable exception privately. Never offer a benefit in exchange for a review.

> I’m sorry the export failed. I’ll check the job and the credit entry together so we can see what happened. I haven’t confirmed a refund yet. Please hold off on another export while I check.

## “I still don’t see the refund”

Check the actual provider status and date. If pending, say so. If completed, distinguish the refund being issued from the bank posting it. Use only a verified posting window. If overdue, trace the original refund before considering another action.

> I’m sorry you had to follow up. I confirmed the refund was issued on [date]. I’ll check the payment reference and follow up by [time] if it still hasn’t appeared.

If a customer also reports a product failure, follow the [complaint guide](complaints.md) even after billing is settled.
