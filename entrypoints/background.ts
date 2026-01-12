import ZhipuAI from "@/api/zhipuAI";
import type { Seting, Message, AIMessageType } from "@/type/index";
import { useSeting } from "@/hooks/use-seting";
import {
  getSeting,
  onAIMessage,
  sendGenerateMD,
  getVideoContent,
  sendVideoContentToSidepanel,
} from "@/messags/messaging";

export default defineBackground(() => {
  const sidePanelPath = "sidepanel.html";
  const hostnames = ["www.bilibili.com"];
  const getHostname = (tab: chrome.tabs.Tab) => {
    const url = tab.url ?? tab.pendingUrl;
    const faviconUrl = tab.favIconUrl;
    if (!url || !faviconUrl) return "";
    const hostname = new URL(url).hostname;
    return hostname;
  };
  const { globalData, getGlobalData } = useSeting();

  const openSidePanel = async (
    windowId: number,
    tabId?: number,
    scope?: string
  ) => {
    const options = {
      path: sidePanelPath,
      enabled: true,
      ...(tabId !== undefined ? { tabId } : { windowId }),
    };

    if (scope === "tab-specific" && tabId !== undefined) {
      await browser.sidePanel.setOptions(options, () => {
        browser.sidePanel.open({ tabId });
      });
    } else {
      await browser.sidePanel.setOptions(
        { path: sidePanelPath, enabled: true },
        () => {
          browser.sidePanel.open({ windowId });
        }
      );
    }
  };

  const updateSidePanel = async (tabId: number) => {
    const tab = await browser.tabs.get(tabId);
    const hostname = getHostname(tab);
    if (hostnames.includes(hostname)) {
      await browser.sidePanel.setOptions({
        tabId,
        path: sidePanelPath,
        enabled: true,
      });
    } else {
      await browser.sidePanel.setOptions({
        tabId,
        enabled: false,
      });
    }
  };

  browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === "complete") {
      await updateSidePanel(tabId);
    }
  });

  browser.action.onClicked.addListener(async (tab) => {
    const hostname = getHostname(tab);
    if (hostnames.includes(hostname)) {
      await openSidePanel(tab.windowId, tab.id, "tab-specific");
    }
  });

  // 转发sidepanel与content通信
  getVideoContent((data) => {
    setTimeout(() => {
      sendVideoContentToSidepanel(data);
    });
  });

  onAIMessage(({ type, videoContent, message = [] }) => {
    if (type === "MindMap") {
      if (videoContent?.bvid) {
        const messages: Message[] = [
          {
            role: "system",
            content: `你是一名思维导图设计专家，分析内容。根据内容输出思维导图要求符合快速了解学习当前内容信息。请以markdown格式输出，只输出思维导图markdown部分`,
          },
          {
            role: "user",
            content: `${videoContent.captions}`,
          },
        ];
        generateMD(type, messages);
      }

      return;
    }

    if (type === "SumUp") {
      if (videoContent?.bvid) {
        // 精确提炼内容核心主旨，用一句话的方式明确核心内容。
        // 智能识別内容主要关键词，更聚焦地掌握文章的重要信息点。
        // 深入挖掘观点和思想，全面了解内容中的多维度视角。
        // 以十个关键问题的形式提供内容概览，在短时间内了解其核心内容。

        const messages: Message[] = [
          {
            role: "user",
            content: `
            请根据以下视频内容生成一个**简洁的摘要**，要求如下：  
            1. **核心信息提取**：总结视频的**主题**和**关键点**（如论点、技术、事件、解决方案等），并标注**重要数据、时间、人物或术语**。  
            2. **结构要求**：采用**分点或段落形式**，按逻辑顺序呈现：  
              - 背景/问题（如“视频讨论了XX领域的XX问题”）  
              - 核心内容（如“提出了XX方法/观点，关键证据包括XX”）  
              - 结论/影响（如“最终结论是XX，未来可能应用于XX领域”）  
            3. **特殊要求**：  
              - 语言风格：**简洁明了**（避免专业术语过多时需解释）  
              - 忽略无关内容（如广告、重复片段、与主题无关的背景信息）  
            4. **附加说明**：  
              - 如果视频包含**访谈/辩论**，请区分不同观点并标注来源（如“嘉宾A认为...，嘉宾B反驳指出...”）  
              - 如果视频有**技术/数据展示**，请列出关键数值或图表结论  
              - 如果是**剧情类视频**，请简要描述主要情节和转折点  
            `,
          },
          {
            role: "user",
            content: `${JSON.stringify(videoContent.subtitleResponseBody)}`,
          },
        ];

        generateMD(type, messages);
      }
    }

    if (type === "Chat") {
      const messages: Message[] = [
        {
          role: "user",
          content: `${videoContent?.captions}`,
        },
        ...message,
      ];
      generateMD(type, messages);
    }
  });

  const generateMD = async (
    type: AIMessageType,
    messages: Message[],
    callback?: (mdContent: string) => void
  ) => {
    await getGlobalData();
    const { apiKey, doneMarked } = globalData || {};
    if (!apiKey || !doneMarked) {
      sendGenerateMD(type, {
        messages: "缺少apiKey",
        error: "缺少apiKey",
        isEnd: true,
      });
      return;
    }
    await ZhipuAI(
      {
        config: globalData,
        messages,
      },
      (response) => {
        if (!response) return;

        if (response.isEnd && response.messages) {
          callback?.(response.messages);
        }

        sendGenerateMD(type, response);
      }
    );
  };
});
