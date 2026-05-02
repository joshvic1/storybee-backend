const express = require("express");
const router = express.Router();
const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// POST /api/ai/generate-title
// body: { content: string }
router.post("/generate-title", async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || typeof content !== "string") {
      return res.status(400).json({ error: "Content is required" });
    }

    const system = `You are an assistant that writes punchy, clickbait titles for anonymous Nigerian relationship/sex/love stories. \n- Keep it purely nigerian vibe, no professional word. Something that will make people want to click and read.\n- Avoid explicit words; keep YouTube/TikTok safe.\n- Use casual Nigerian vibe when it fits.\n- No quotation marks.`;

    const user = `Story: ${content}\n\nReturn only the title.`;

    const resp = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      temperature: 0.7,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });

    const title = resp.choices?.[0]?.message?.content?.trim() || "Untitled";
    res.json({ title });
  } catch (e) {
    console.error("Title gen error:", e);
    res.status(500).json({ error: "Failed to generate title" });
  }
});

module.exports = router;
