import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// 🧠 Conversation memory (simple global memory)
let conversationHistory = [
  {
    role: "system",
    content:
      "You are a smart AI voice assistant for students. Give clear, helpful, and concise answers."
  }
];

// 🎯 MAIN ROUTE
app.post("/chat", async (req, res) => {
  try {
    const userText = req.body.message;
    console.log("User:", userText);

    // 🧠 Get response (NO API)
    const aiResponse = getAIResponse(userText);
    console.log("AI:", aiResponse);

    // 🔊 Convert to voice
    const audioUrl = await generateVoice(aiResponse);
    console.log("Audio URL:", audioUrl);

    res.json({ audioUrl });

  } catch (error) {
    console.error("ERROR:", error.response?.data || error.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// 🧠 AI RESPONSE FUNCTION
function getAIResponse(userText) {
  const text = userText.toLowerCase();

  // 🎯 Interview Mode
  if (text.includes("interview")) {
    return "Sure. Let's start your mock interview. First question: Tell me about yourself.";
  }

  if (text.includes("tell me about yourself")) {
    return "You should briefly introduce your background, skills, and goals. Keep it under one minute.";
  }

  if (text.includes("strength")) {
    return "A good answer includes communication skills, problem-solving, and adaptability with examples.";
  }

  if (text.includes("weakness")) {
    return "Mention a real weakness but show how you are improving it.";
  }

  // 📚 Exam / Study Mode
  if (text.includes("exam") || text.includes("study")) {
    return "To crack exams, focus on consistency, revise regularly, and practice previous year questions.";
  }

  // ⏰ Productivity
  if (text.includes("time") || text.includes("manage")) {
    return "Use techniques like Pomodoro, prioritize tasks, and avoid distractions.";
  }

  // 👋 Greetings
  if (text.includes("hello") || text.includes("hi")) {
    return "Hello! How can I assist you today?";
  }

  // 🔄 Default fallback
  return "That's interesting. Can you tell me more about that?";
}

// 🔊 MURF VOICE FUNCTION
async function generateVoice(text) {
  const response = await axios.post(
    "https://api.murf.ai/v1/speech/generate",
    {
      text: text,
      voiceId: "en-US-natalie",   // ✅ safe working voice
      modelVersion: "GEN2"        // ✅ correct parameter
    },
    {
      headers: {
        "api-key": process.env.MURF_API_KEY,
        "Content-Type": "application/json"
      }
    }
  );

  console.log("Murf Response:", response.data);

  // Handle different response formats safely
  return response.data.audio_url || response.data.audioFile;
}

// 🚀 START SERVER
app.listen(5000, () => {
  console.log("✅ Server running on port 5000");
});