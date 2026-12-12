import { ResultAsync } from "neverthrow";
import { CurrencyError } from "../error/currency.error";

export async function unwrapCurrencyRequest<T>(
  request: Promise<T>,
  action: string,
): Promise<T> {
  const result = await ResultAsync.fromPromise(
    request,
    (cause) =>
      new CurrencyError(
        `Failed to ${action}: ${cause instanceof Error ? cause.message : String(cause)}`,
      ),
  );

  if (result.isErr()) throw result.error;
  return result.value;
}
