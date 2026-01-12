/**
 * 将秒数格式化为 HH:MM:SS 格式
 * @param {number} seconds - 秒数（浮点数）
 * @returns {string} 格式化后的时间字符串
 */
export function formatTime(seconds: number) {
  const sec = Math.floor(seconds); // 取整为整数秒
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [
    String(h).padStart(2, "0"),
    String(m).padStart(2, "0"),
    String(s).padStart(2, "0"),
  ].join(":");
}

/**
 * 合并字幕为30秒一段，并格式化时间轴
 * @param {Array} subtitles - 原始字幕数组
 * @returns {Array} 合并后的时间轴和文案
 */
export function mergeSubtitles(
  subtitles: Array<{
    from: number;
    to: number;
    content: string;
  }>
) {
  const result: Array<{
    from: number;
    to: number;
    content: string;
    timeRange: string;
  }> = [];

  if (!subtitles || subtitles.length === 0) return result;

  let currentStart = subtitles[0].from;
  let currentEnd = currentStart + 30;
  let currentContent: string[] = [];
  let maxTo = currentStart;

  for (const sub of subtitles) {
    const { from, to, content } = sub;

    // 如果当前字幕能完整地包含在当前段的时间范围内
    if (from >= currentStart && to <= currentEnd) {
      currentContent.push(content);
      maxTo = Math.max(maxTo, to);
    } else {
      // 否则，当前段已满或当前字幕超出当前段时间范围
      // 保存当前段
      const timeRange = `${formatTime(currentStart)} - ${formatTime(maxTo)}`;
      result.push({
        from: currentStart,
        to: maxTo,
        content: currentContent.join("，"),
        timeRange,
      });

      // 开启新段
      currentStart = from;
      currentEnd = currentStart + 30;
      currentContent = [content];
      maxTo = to;
    }
  }

  // 处理最后一段
  if (currentContent.length > 0) {
    const timeRange = `${formatTime(currentStart)} - ${formatTime(maxTo)}`;
    result.push({
      from: currentStart,
      to: maxTo,
      content: currentContent.join("，"),
      timeRange,
    });
  }

  return result;
}
