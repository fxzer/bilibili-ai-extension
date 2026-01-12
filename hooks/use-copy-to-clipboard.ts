import { ref } from "vue";
import { marked } from "marked";

// 定义 Hook 返回值类型
interface UseCopyToClipboardResult {
  copyToClipboard: (text: string, isHtml?: boolean) => Promise<void>;
  isCopied: ReturnType<typeof ref<boolean>>;
}

// 自定义 Hook
export function useCopyToClipboard(
  resetInterval: number = 3000
): UseCopyToClipboardResult {
  const isCopied = ref<boolean>(false);

  const copyToClipboard = async (
    content: string,
    isHtml: boolean = false
  ): Promise<void> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        let textToCopy = content;

        if (isHtml) {
          const html = await marked.parse(content);
          const tempElement = document.createElement("div");
          tempElement.innerHTML = html;
          textToCopy = tempElement.innerText;
        }

        await navigator.clipboard.writeText(textToCopy);
        isCopied.value = true;

        setTimeout(() => {
          isCopied.value = false;
        }, resetInterval);
      }
    } catch (err) {
      console.error("Failed to copy:", err);
      isCopied.value = false;
    }
  };

  return { copyToClipboard, isCopied };
}
