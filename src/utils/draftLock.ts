// On origins without Web Locks, an exclusive IndexedDB transaction can guard the same
// synchronous localStorage read/merge/write. Nothing is written to the database.
function transactionLock<T>(task: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('germandians:draft-locks', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('locks');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const transaction = db.transaction('locks', 'readwrite');
      let result: T;
      transaction.oncomplete = () => { db.close(); resolve(result); };
      transaction.onabort = () => { db.close(); reject(transaction.error); };
      const request = transaction.objectStore('locks').get('draft');
      request.onsuccess = () => {
        try {
          result = task();
        } catch (error) {
          transaction.abort();
          reject(error);
        }
      };
    };
  });
}

export function withDraftLock<T>(key: string, task: () => T): Promise<T> {
  if (navigator.locks?.request) return navigator.locks.request(key, task);
  return transactionLock(task);
}
