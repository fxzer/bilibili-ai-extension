import { decrypt, encrypt } from "@/utils/aes";
import { storage } from "#imports";

export const useLocalStorage = <T>(key: string) => {
  const encryptKey = encrypt(key);

  const get = async (defaultValue?: T): Promise<T | undefined> => {
    const encryptedValue = await storage.getItem<string>(`local:${encryptKey}`);
    if (!encryptedValue) return defaultValue;

    try {
      const decrypted = decrypt(encryptedValue);
      return JSON.parse(decrypted) as T;
    } catch (e) {
      console.error(`Error parsing localStorage value for key "${key}":`, e);
      return defaultValue;
    }
  };

  const set = async (value: T) => {
    const serialized = JSON.stringify(value);
    const encrypted = encrypt(serialized);
    await storage.setItem<string>(`local:${encryptKey}`, encrypted);
  };

  const remove = async () => {
    await storage.removeItem(`local:${encryptKey}`);
  };

  return {
    get,
    set,
    remove,
  };
};
