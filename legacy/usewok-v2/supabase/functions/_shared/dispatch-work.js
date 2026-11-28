// Retain slow receiver work without holding the interactive request open.
export async function dispatchWork(work, runtime) {
  if (runtime?.waitUntil) { runtime.waitUntil(work); return {queued:true}; }
  await work;
  return {queued:false};
}