export async function retryAsync<T>(
  fn: (attempt: number) => Promise<[T, any]>,
  options: {
    retries: number;
    delayFn: (attempt: number) => number;
    onError: (err: any, attempt: number, isLast: boolean) => void;
  },
): Promise<T> {
  for (let attempt = 1; attempt <= options.retries; attempt++) {
    if (attempt > 1) {
      await new Promise((resolve) =>
        setTimeout(resolve, options.delayFn(attempt)),
      );
    }
    const [result, err] = await fn(attempt);
    if (!err) return result;
    const isLast = attempt === options.retries;
    options.onError(err, attempt, isLast);
    if (isLast) throw err;
  }
  throw new Error("unreachable");
}
