import { toast } from '../ui/toast.js';

export function readStorage(key, fallback, storage = sessionStorage) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function saveStorage(key, data, storage = sessionStorage) {
  try {
    storage.setItem(key, JSON.stringify(data));
  } catch {
    toast('Trình duyệt chưa cho phép lưu tùy chọn.');
  }
}
