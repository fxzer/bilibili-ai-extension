import { defineExtensionMessaging } from "@webext-core/messaging";
import { type VideoContent } from "@/api/bilibili";
import type {
  Seting,
  AIMessageType,
  ZhipuAIPortResponse,
  AIMessage,
  Message,
  MessageData,
  CacheDataType,
  VideoContentToSidepanel,
} from "@/type/index";

const getActiveTabId = () => {
  return browser.tabs
    .query({ active: true, currentWindow: true })
    .then((tabs) => {
      if (tabs.length > 0) {
        return tabs[0].id; // 获取激活的 tab ID
      }
    });
};

interface ProtocolMap {
  seting: (data?: Seting) => void;
  openSidepanel: () => void;
  videoContent: (data?: VideoContentToSidepanel) => void;
  videoContentToSidepanel: (data?: VideoContentToSidepanel) => void;
  generateMD: (data: MessageData) => void;
  aiMessage: (data: AIMessage) => void;
  cache: (data: CacheDataType) => void;
  seekToTime: (data: number) => void;
}

export const { sendMessage, onMessage } =
  defineExtensionMessaging<ProtocolMap>();

export const onOpenSidepanel = (callback: ProtocolMap["openSidepanel"]) => {
  onMessage("openSidepanel", callback);
};

export const openSidepanel = async () => {
  const activeTabId = await getActiveTabId(); // 获取激活的 tab ID
  sendMessage("openSidepanel", undefined, activeTabId); // 发送消息时包含 tab ID
};

export const getSeting = (callback: ProtocolMap["seting"]) => {
  onMessage("seting", (message) => {
    callback(message.data);
  });
};

export const sendSeting  = (data?: Seting) => {
  sendMessage("seting", data);
};

export const getVideoContent = (callback: ProtocolMap["videoContent"]) => {
  onMessage("videoContent", (message) => {
    callback(message.data);
  });
};

export const sendVideoContent = (data?: VideoContentToSidepanel) => {
  sendMessage("videoContent", data);
};

export const getVideoContentToSidepanel = (
  callback: ProtocolMap["videoContentToSidepanel"]
) => {
  onMessage("videoContentToSidepanel", (message) => {
    callback(message.data);
  });
};

export const sendVideoContentToSidepanel = (data?: VideoContentToSidepanel) => {
  sendMessage("videoContentToSidepanel", data);
};

export const sendGenerateMD = (
  type: AIMessageType,
  data?: ZhipuAIPortResponse
) => {
  sendMessage("generateMD", { type, data });
};

export const getGenerateMD = (callback: ProtocolMap["generateMD"]) => {
  onMessage("generateMD", (message) => {
    callback(message.data);
  });
};

export const sendAIMessage = (
  type: AIMessageType,
  videoContent?: VideoContent,
  message?: Message[]
) => {
  sendMessage("aiMessage", { type, videoContent, message });
};

export const onAIMessage = (callback: ProtocolMap["aiMessage"]) => {
  onMessage("aiMessage", (message) => {
    callback(message.data);
  });
};

export const sendCache = async (data: CacheDataType) => {
  const activeTabId = await getActiveTabId(); // 获取激活的 tab ID
  sendMessage("cache", data, activeTabId);
};

export const getCache = (callback: ProtocolMap["cache"]) => {
  onMessage("cache", (message) => {
    callback(message.data);
  });
};


export const sendSeekToTime = async (data: number) => {
  const activeTabId = await getActiveTabId(); // 获取激活的 tab ID
  sendMessage("seekToTime", data, activeTabId);
};

export const getSeekToTime = (callback: ProtocolMap["seekToTime"]) => {
  onMessage("seekToTime", (message) => {
    callback(message.data);
  });
};


