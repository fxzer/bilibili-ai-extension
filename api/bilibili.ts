import request from "@/api/request";

interface Episode {
  bvid: string;
}

interface View {
  ugc_season: {
    sections: {
      episodes: Episode[];
    }[];
  };
  aid: number;
  cid: number;
  title: string;
  desc: string;
  bvid: string;
}

interface ResponseData {
  data: {
    View: View;
  };
}

interface Subtitle {
  subtitle_url: string;
}

interface PlayerResponseData {
  data: {
    subtitle: {
      subtitles: Subtitle[];
    };
  };
}

export interface SubtitleResponseItem {
  content: string;
  from: number;
  to: number;
}

export interface SubtitleResponse {
  body: SubtitleResponseItem[];
}

export interface VideoContent {
  aid: number;
  cid: number;
  title: string;
  desc: string;
  bvid: string;
  captions: string;
  subtitleResponseBody: SubtitleResponse["body"];
}

async function fetchDetail(bvid: string): Promise<View> {
  const response = await request.get<{}, ResponseData>(
    "https://api.bilibili.com/x/web-interface/wbi/view/detail",
    {
      params: {
        platform: "web",
        bvid: bvid,
      },
      withCredentials: true,
    }
  );
  return response.data.View;
}

async function fetchPlayerData(
  aid: number,
  cid: number
): Promise<PlayerResponseData> {
  const response = await request.get<{}, PlayerResponseData>(
    "https://api.bilibili.com/x/player/wbi/v2",
    {
      params: {
        aid: aid,
        cid: cid,
      },
      withCredentials: true,
    }
  );
  return response;
}

async function fetchSubtitle(subtitleUrl: string): Promise<SubtitleResponse> {
  const response = await request.get<{}, SubtitleResponse>(
    "https:" + subtitleUrl
  );
  return response;
}

// 使用便捷方法
export async function getVideoInfo(): Promise<VideoContent | undefined> {
  const bvid = location?.pathname?.split("/video/")[1]?.split("/")[0];
  if (!bvid) return;
  try {
    const View = await fetchDetail(bvid);
    const playerData = await fetchPlayerData(View.aid, View.cid);
    const subtitleUrl = playerData.data.subtitle.subtitles?.[0]?.subtitle_url;
    if (!subtitleUrl) return;
    const subtitleResponse = await fetchSubtitle(subtitleUrl);

    const captions = subtitleResponse.body.reduce(
      (accumulator, item) => accumulator + item.content + ",",
      ""
    );

    const result = {
      aid: View.aid,
      cid: View.cid,
      title: View.title,
      desc: View.desc,
      bvid: View.bvid,
      captions,
      subtitleResponseBody: subtitleResponse.body,
    };
    return result;
  } catch (error) {
    console.error("请求失败，请登录:", error);
  }
}
