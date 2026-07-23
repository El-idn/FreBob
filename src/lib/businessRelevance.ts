/**
 * Heuristic: only business sales / orders / invoices / receipts should extract.
 * Mirrors server/src/services/businessRelevance.ts for offline mock mode.
 */

export class ExtractionIrrelevantError extends Error {
  reason: string;

  constructor(reason: string) {
    super(reason);
    this.name = 'ExtractionIrrelevantError';
    this.reason = reason;
  }
}

const BUSINESS_HINT =
  /₦|\bnaira\b|\bpay|\bpaid|\btransfer|\bcash|\bpos\b|\border|\bsell|\bsold|\bbuy|\bprice|\bhow much|\binvoice|\breceipt|\bstock|\bkeep\b|\breserve|\bqty\b|\bquantity|\bpcs\b|\bpack|\bdeliver|\bbalance|\bowe|\bproduct|\bgoods|\bitem\b|\bcustomer:|\bseller:|\bcharg|\bphone|\bjollof|\bsuya|\bmalaria|\blaundry|\banakra|\banara|\bwholesale|\brice\b|\bnoodles|\bdetergent|\bbuds|\bsamsung|\bgalaxy|\ba15|\ba05|\bbraid|\bmanicure|\bsuit\b|\bumbrella|\bbale\b/i;

const GREETING_LINE =
  /^(customer:\s*|seller:\s*)?(how far|how are you|good morning|good evening|good afternoon|hello|hi|sup|wetin dey|you dey|ok|okay|thanks|thank you|lol|haha|abeg|please call me|see you|i dey fine|i'm fine)[\s!.?]*$/i;

export function isBusinessRelevantText(text: string): boolean {
  const t = text.trim();
  if (t.length < 6) return false;
  if (GREETING_LINE.test(t)) return false;

  const lines = t
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const bodyLines = lines.map((line) => line.replace(/^[^:]+:\s*/i, '').trim());
  if (
    bodyLines.length > 0 &&
    bodyLines.length <= 3 &&
    bodyLines.every((line) => GREETING_LINE.test(line) || line.length < 10)
  ) {
    return BUSINESS_HINT.test(t);
  }

  if (BUSINESS_HINT.test(t)) return true;
  if (/\d{3,}/.test(t) && /(want|need|keep|buy|sell|pay|order|for me|deliver)/i.test(t)) {
    return true;
  }
  return false;
}

export function assertBusinessRelevantText(
  text: string,
  opts?: { sampleId?: string; source?: string },
): void {
  if (opts?.sampleId) return;
  if (opts?.source === 'scanner' || opts?.source === 'manual') return;

  const trimmed = text.trim();
  if (!trimmed) {
    throw new ExtractionIrrelevantError(
      'No conversation text to extract. Paste a business chat, SMS, or receipt.',
    );
  }
  if (!isBusinessRelevantText(trimmed)) {
    throw new ExtractionIrrelevantError(
      'This does not look like a business sale, order, invoice, or receipt. Paste a customer order chat or receipt instead.',
    );
  }
}
