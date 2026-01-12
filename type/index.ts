import { type VideoContent } from "@/api/bilibili";

export type Role = "assistant" | "user" | "system" | "error" | "null";

export type AIMessageType = "MindMap" | "SumUp" | "Chat";
export interface Message {
  type?: "component" | "md";
  role: Role;
  content: string;
  timestamp?: Date;
}

export type GetListingInfo = () => Message[];
export type GetProductDetails = () => Message[];
export type GetShowPageContent = () => string;
export type PushMessage = (value: string, role?: Role) => void;
export type SendZhipuAI = (params: {
  messages: Message[];
  isOpenAutoOptimization?: boolean;
}) => void;
export type HandleResend = () => void;
export type HandleCopyToInput = (value: string) => void;

export interface State {
  isLogin: boolean;
  showPlugin: boolean;
  loading: boolean;
  isMessageNull: boolean;
  messageList: Message[];
  fullResponse: string;
  lastQuestion: Message[];
  contextRelationCoefficient: number;
}

export interface CacheData {
  messagesList?: Message[];
  userInput?: string;
  newestMessages?: string;
}

export interface Seting {
  apiKey?: string;
  apiUrl: string;
  doneMarked: string;
  model: string;
}

export interface Provider {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  models: string[];
}

export interface VideoContentToSidepanel {
  videoContent?: VideoContent;
  data?: CacheData;
}

export interface CacheDataType {
  type: AIMessageType;
  data?: CacheData;
}
export interface ZhipuAIPortResponse {
  id?: string | number;
  messages?: string;
  error?: unknown;
  isEnd?: boolean;
}

export interface MessageData {
  type: AIMessageType;
  data?: ZhipuAIPortResponse;
}

export interface AIMessage {
  type: AIMessageType;
  videoContent?: VideoContent;
  message?: Message[];
}

export interface ZhipuAIPortrequest {
  config: Seting;
  messages: Message[];
}

export type Action =
  | { type: "SET_SHOW_PLUGIN"; payload: boolean }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_MESSAGE_NULL"; payload: boolean }
  | { type: "SET_IS_LOGIN"; payload: boolean }
  | { type: "PUSH_MESSAGE"; payload: Message }
  | { type: "SET_FULL_RESPONSE"; payload: string }
  | { type: "SET_LAST_QUESTION"; payload: Message[] }
  | { type: "SET_CONTEXT_RELATION_COEFFICIENT"; payload: number };
