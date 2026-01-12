import { decrypt, encrypt } from "@/utils/aes";

export const useSessionStorage = <T>(key: string) => {
  const encryptKey = encrypt(key);

  const get = (defaultValue?: T): T | undefined => {
    const encryptedValue = window.sessionStorage.getItem(encryptKey);
    if (!encryptedValue) return defaultValue;

    try {
      const decrypted = decrypt(encryptedValue);
      return JSON.parse(decrypted) as T;
    } catch (e) {
      console.error(`Error parsing sessionStorage value for key "${key}":`, e);
      return defaultValue;
    }
  };

  const set = (value: T): void => {
    const serialized = JSON.stringify(value);
    const encrypted = encrypt(serialized);
    window.sessionStorage.setItem(encryptKey, encrypted);
  };

  const remove = (): void => {
    window.sessionStorage.removeItem(encryptKey);
  };

  return {
    get,
    set,
    remove,
  };
};
