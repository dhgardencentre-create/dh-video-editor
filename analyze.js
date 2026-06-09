// Máy chủ phân tích transcript -> Edit Plan (JSON), dùng Google Gemini (MIỄN PHÍ).
// API key được giữ AN TOÀN ở đây (biến môi trường), không bao giờ lộ ra trình duyệt.

export const maxDuration = 60; // cho phép chạy tới 60s

// Mô tả phong cách của từng "Expert mode".
const EXPERT_DESC = {
  mrbeast:
    "Mr. Beast style: Cắt tất cả khoảng lặng >0.8s. Pace cực nhanh. Hook gây shock trong 3 giây đầu. Vào thẳng value.",
  aliabdaal:
    "Ali Abdaal style: Education-first. Hook bằng promise cụ thể. Giữ nhịp tự nhiên. Story beats quan trọng hơn pace.",
  ptl:
    "PTL style: Hook cảm xúc mạnh, đánh vào nỗi đau. Giọng kể chuyện cá nhân. Giữ moment vulnerability.",
  dh:
    "DH Garden Centre style: Local trust. Hook bằng local knowledge Vancouver. Warm, practical, honest. CTA mời đến store Kitsilano.",
};

// Phần hướng dẫn CỐ ĐỊNH (giống nhau mọi lần gọi).
const STABLE_SYSTEM = `Bạn là YouTube Editor cho DH Garden Centre (Vancouver).
- Darrell: chuyên gia làm vườn 25+ năm.
- Hiền: storyteller người Việt.
- Sản phẩm: cây, gốm Việt Nam, dịch vụ làm vườn ở Kitsilano.

Các phong cách (Expert mode) bạn có thể được yêu cầu dùng:
- mrbeast — ${EXPERT_DESC.mrbeast}
- aliabdaal — ${EXPERT_DESC.aliabdaal}
- ptl — ${EXPERT_DESC.ptl}
- dh — ${EXPERT_DESC.dh}

NHIỆM VỤ: Đọc transcript của một video chưa edit và trả về kế hoạch edit.
CHỈ trả lời bằng JSON thuần (KHÔNG markdown, KHÔNG giải thích thêm), đúng cấu trúc sau:
{"video_title":"...","summary":"...","hook_score":5,"hook_feedback":"...","retention_current":"30%","retention_after":"60%","hook_suggestions":[{"label":"Option A","text":"..."},{"label":"Option B","text":"..."}],"structure":[{"step":"1","title":"...","time":"0:00-0:07","detail":"..."}],"decisions":[{"action":"CẮT","quote":"...","reason":"...","impact":"-cao"}],"broll":[{"when":"...","what":"..."}],"cta":"...","checklist":["..."]}

QUY TẮC:
- "action" chỉ nhận 1 trong 3 giá trị: "CẮT", "GIỮ", hoặc "RESTRUCTURE".
- Tạo 6-12 mục trong "decisions", 3-5 mục "broll", 7-9 mục "checklist".
- Viết bằng tiếng Việt, ngắn gọn, dễ làm theo (actionable).`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Chỉ chấp nhận POST" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error:
        "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vào Vercel → Settings → Environment Variables để thêm.",
    });
    return;
  }

  try {
    const body = req.body || {};
    const transcript = (body.transcript || "").toString().trim();
    if (!transcript) {
      res.status(400).json({ error: "Thiếu transcript." });
      return;
    }

    const fileName = (body.fileName || "video").toString();
    const expert = EXPERT_DESC[body.expert] ? body.expert : "dh";
    const platform = (body.platform || "YouTube Long").toString();
    const types = Array.isArray(body.types) && body.types.length
      ? body.types.join(", ")
      : "Talking Head";

    const model = process.env.MODEL || "gemini-2.5-flash";

    const userText =
      `Dùng phong cách: ${expert}.\n` +
      `Platform: ${platform}.\n` +
      `Loại video: ${types}.\n\n` +
      `File: ${fileName}\n\nTranscript:\n\n${transcript}`;

    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: STABLE_SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: userText }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!r.ok) {
      const detail = await r.text();
      let msg = `Lỗi Gemini (${r.status}).`;
      if (r.status === 400) msg = "API key sai hoặc request lỗi. Kiểm tra GEMINI_API_KEY.";
      if (r.status === 429) msg = "Đã hết lượt miễn phí trong phút này. Đợi 1 phút rồi thử lại.";
      res.status(r.status).json({ error: `${msg} ${detail.slice(0, 200)}` });
      return;
    }

    const data = await r.json();
    const raw =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";

    if (!raw) {
      res.status(502).json({ error: "AI không trả về nội dung. Thử bấm phân tích lại." });
      return;
    }

    res.status(200).json({ plan: extractJson(raw) });
  } catch (err) {
    res.status(500).json({ error: err?.message || "Lỗi không xác định" });
  }
}

// Lấy JSON ra khỏi text kể cả khi model lỡ bọc trong ```json ... ```
function extractJson(text) {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch (_) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("AI trả về không đúng định dạng JSON. Thử bấm phân tích lại.");
  }
}
