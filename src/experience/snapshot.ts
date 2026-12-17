type Job = { resolve: (c: HTMLCanvasElement) => void; reject: (e: Error) => void };

let pending: Job | null = null;

/** Ask the café renderer for a square close-up of the served cup on its next frame. */
export function captureCup(timeoutMs = 3000): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending = null;
      reject(new Error("Cup snapshot timed out"));
    }, timeoutMs);
    pending = {
      resolve: (c) => {
        clearTimeout(timer);
        resolve(c);
      },
      reject: (e) => {
        clearTimeout(timer);
        reject(e);
      },
    };
  });
}

export function takeCaptureJob(): Job | null {
  const job = pending;
  pending = null;
  return job;
}
