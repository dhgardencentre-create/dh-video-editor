// Máy chủ phiên dịch audio -> transcript (TÙY CHỌN).
// Chỉ bật khi có biến môi trường GROQ_API_KEY. Nếu không có -> trả 503 để giao diện
// tự động chỉ nhân viên dùng cách Whisper thủ công.
// Dùng Groq Whisper (nhanh, rẻ). Trình duyệt đã nén audio nhỏ trước khi gửi lên.

export const maxDuration = 60;

// Cho phép body lớn hơn mặc định (audio nén ~ vài MB).
export const config = { api: { bodyParser: { sizeLimit: "12mb" } } };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Chỉ chấp nhận POST" });
    return;
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    // Chưa bật tính năng tự động -> giao diện sẽ hướng dẫn dùng Whisper.
    res.status(503).json({ error: "transcribe_not_configured" });
    return;
  }

  try {
    const body = req.body || {};
    const audioBase64 = body.audioBase64;
    const lang = (body.lang || "").toString().toLowerCase().slice(0, 2); // "en","vi"...
    if (!audioBase64) {
      res.status(400).json({ error: "Thiếu audio." });
      return;
    }

    const buffer = Buffer.from(audioBase64, "base64");
    const blob = new Blob([buffer], { type: "audio/wav" });

    const form = new FormData();
    form.append("file", blob, "audio.wav");
    form.append("model", "whisper-large-v3");
    if (lang) form.append("language", lang);
    form.append("response_format", "text");

    const r = await fetch(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      { method: "POST", headers: { Authorization: `Bearer ${apiKey}` }, body: form }
    );

    if (!r.ok) {
      const detail = await r.text();
      res.status(r.status).json({ error: `Lỗi phiên dịch: ${detail.slice(0, 300)}` });
      return;
    }

    const text = await r.text();
    res.status(200).json({ transcript: text.trim() });
  } catch (err) {
    res.status(500).json({ error: err?.message || "Lỗi phiên dịch không xác định" });
  }
}
