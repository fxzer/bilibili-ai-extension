import type { Seting } from "@/type/index";
import { useLocalStorage } from "@/hooks/use-local-storage";

export function useSeting() {
  const API_URL = "https://open.bigmodel.cn/api/paas/v4/chat/completions";
  const DONE_MARKER = "data: [DONE]";
  const MODEL_NAME = "glm-4-flash-250414";
  const seting = useLocalStorage<Seting>("seting");
  const globalData = reactive<Seting>({
    apiKey: "",
    model: MODEL_NAME,
    apiUrl: API_URL,
    doneMarked: DONE_MARKER,
  });

  const setGlobalData = (data: Seting) => {
    seting.set(data);
  };
  const getGlobalData = async () => {
    const comfig = await seting.get();
    return Object.assign(globalData, comfig);
  };
  return { globalData, setGlobalData, getGlobalData };
}
