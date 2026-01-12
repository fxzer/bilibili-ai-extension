import axios from "axios";

import type { ZhipuAIPortrequest, ZhipuAIPortResponse } from "@/type/index";

async function createChatCompletion(data: ZhipuAIPortrequest) {
  const { apiKey, model, apiUrl, doneMarked } = data.config || {};
  return axios({
    method: "post",
    url: apiUrl,
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    responseType: "stream",
    data: {
      model: model,
      messages: data.messages,
      stream: true,
    },
  }).then((res) => {
    const stream = res.data;
    return streamToJSON(stream, doneMarked);
  });
}

async function* streamToJSON(stream: ReadableStream, doneMarked: string) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");

      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i].trim();
        if (line.startsWith("data: ") && line !== doneMarked) {
          yield JSON.parse(line.slice(6));
        }
      }

      buffer = lines[lines.length - 1];
    }

    if (buffer.trim() && buffer.trim() !== doneMarked) {
      yield JSON.parse(buffer.trim().slice(6));
    }
  } finally {
    reader.releaseLock();
  }
}

const ZhipuAI = async (
  request: ZhipuAIPortrequest,
  callback: (params: ZhipuAIPortResponse) => void
) => {
  try {
    const { apiKey } = request.config;
    const { messages } = request;
    if (!apiKey || messages.length === 0) {
      return callback({ error: "缺少参数" });
    }
    const completion = await createChatCompletion(request);
    let fullResponse = "";

    for await (const chunk of completion) {
      const { reasoning_content = "", content = "" } =
        chunk?.choices?.[0]?.delta || {};
      if (reasoning_content || content) {
        fullResponse += reasoning_content || content;
        callback({
          id: chunk.id,
          messages: fullResponse,
          isEnd: false,
        });
      }
    }
    callback({ messages: fullResponse, isEnd: true });
  } catch (error) {
    callback({ error: error || "An unknown error occurred" });
  }
};

export default ZhipuAI;
