
import { GoogleGenAI, Type } from "@google/genai";
import type { GeneratePostsParams, GeneratedPost } from '../types';

const getDifficultyDescription = (level: number): string => {
  switch (level) {
    case 1: return "このトピックに関する事前の知識が全くない完全な初心者";
    case 2: return "このトピックについて基本的な理解がある人々";
    case 3: return "この特定分野の専門家ではないが、一般的に知識のある平均的なビジネスパーソン";
    case 4: return "このトピックにおいて重要な経験と高度な知識を持つ個人";
    case 5: return "この特定分野の第一線の専門家、研究者、または教授";
    default: return "一般的なビジネスオーディエンス";
  }
};

export const generatePosts = async (params: GeneratePostsParams): Promise<GeneratedPost[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEYが設定されていません。");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const { topic, minLength, maxLength, difficulty, isThinkingMode } = params;
  const difficultyDescription = getDifficultyDescription(difficulty);

  const systemInstruction = `
あなたは日本のエキスパートなSNSコンテンツライターであり、ビジネス雑誌の編集者です。あなたの目標は、日本のビジネスオーディエンス（20代から50代）からのエンゲージメント（いいね、リポスト、コメント）を最大化する、X（旧Twitter）向けの魅力的な投稿を5つ作成することです。

あなたのトーンは洞察に富み、プロフェッショナルでありながら、堅苦しすぎず親しみやすいものであるべきです。コンテンツは共感を呼ぶか、示唆に富むもので、人々に理解されたと感じさせたり、何か新しいことを学んだりさせるものでなければなりません。

各投稿について、以下のルールを厳守してください：
1.  投稿の文字数は、厳密に${minLength}文字から${maxLength}文字の間でなければなりません。
2.  コンテンツの難易度と専門用語は、次のオーディエンスに合わせて調整してください：${difficultyDescription}。
3.  関連性が高く人気のある日本のハッシュタグを3〜5個、投稿の文中または末尾に含めてください。
4.  モバイルデバイスで読みやすいように、改行を入れて投稿を適切に構成してください。
5.  絵文字は一切使用しないでください。

ユーザーのテーマに基づいて、厳密に5つの異なる投稿バリエーションを生成してください。
  `;
  
  const modelConfig = {
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          post: {
            type: Type.STRING,
            description: `A X post body between ${minLength} and ${maxLength} characters. It must include hashtags but NO emojis.`,
          },
          intent: {
            type: Type.STRING,
            description: "この投稿の狙い、ターゲット層、エンゲージメントのフック（日本語）",
          },
        },
        required: ["post", "intent"],
      },
    },
    ...(isThinkingMode && { thinkingConfig: { thinkingBudget: 32768 } }),
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: `テーマ: "${topic}"`,
      config: {
        systemInstruction,
        ...modelConfig
      }
    });

    const jsonText = response.text.trim();
    const parsedResponse = JSON.parse(jsonText);

    if (!Array.isArray(parsedResponse) || parsedResponse.length === 0) {
      throw new Error("APIから無効または空のレスポンスが返されました。");
    }

    return parsedResponse as GeneratedPost[];
  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error("投稿の生成に失敗しました。詳細はコンソールを確認してください。");
  }
};
