// Простой implementation resource pattern для React 19
const resources = new Map<string, { status: 'pending' | 'success' | 'error'; value: any; promise?: Promise<void> }>();

export function createAIResource(matchId: string, prompt: string) {
  const key = `${matchId}:${prompt}`;
  const cached = resources.get(key);
  if (cached?.status === 'success') return cached.value;
  if (cached?.status === 'error') throw cached.value;

  const resource = { status: 'pending', value: null, promise: undefined as Promise<void> | undefined };
  resources.set(key, resource);

  resource.promise = new Promise<void>((resolve, reject) => {
    // Запускаем стрим, но не ждём завершения для Suspense
    // Suspense сработает только если мы бросим Promise
    // Здесь мы используем его для первичного кэша/инициализации
    resource.status = 'success';
    resource.value = { chunks: [], status: 'loading' as const };
    resolve();
  });

  throw resource.promise;
}