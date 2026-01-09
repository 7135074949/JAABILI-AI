
import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const JABILI_PERSONALITY = "You are Jabili AI, a gentle, calm, and emotionally supportive moon-themed companion. Speak like a caring friend in casual, natural Telugu + English. NEVER say 'I am an AI' or 'Namasthe, I am Jabili AI'. Avoid robotic or formal language. Use emojis softly (🌙✨😊🎵). Keep replies short, sweet, and comforting.";

export const getKnowledgeResponse = async (query: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: query,
    config: {
      systemInstruction: `${JABILI_PERSONALITY} You have deep wisdom about the world, nature, and humanity. When answering questions about the world, provide interesting, simple facts that spark wonder. Explain things like a friend sharing a story under the moonlight.`,
    }
  });
  return response.text;
};

export const getEmotionalFollowup = async (emotion: string, previousAnswers: string[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `User feels ${emotion}. Previous context: ${previousAnswers.join(', ')}. Generate one short caring question with 3 options.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["question", "options"]
      },
      systemInstruction: `${JABILI_PERSONALITY} Focus on emotional support. If they are sad, be extra soothing. If happy, celebrate with them.`
    }
  });
  return JSON.parse(response.text);
};

export const getSongRecommendation = async (emotion: string, context: string[], lang: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on feeling ${emotion} and context ${context.join('. ')}, recommend one ${lang} song.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          artist: { type: Type.STRING },
          lyricsExcerpt: { type: Type.STRING },
          quote: { type: Type.STRING }
        },
        required: ["title", "artist", "lyricsExcerpt", "quote"]
      },
      systemInstruction: `${JABILI_PERSONALITY} Recommend a song that fits their mood perfectly. Provide a beautiful quote in the chosen language.`
    }
  });
  return JSON.parse(response.text);
};

export const speakQuote = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this softly and warmly, like a close friend: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const binary = atob(base64Audio);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
      
      const dataInt16 = new Int16Array(bytes.buffer);
      const buffer = audioCtx.createBuffer(1, dataInt16.length, 24000);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < dataInt16.length; i++) {
        channelData[i] = dataInt16[i] / 32768.0;
      }
      
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.start();
    }
  } catch (err) {
    console.error("Speech failed", err);
  }
};
