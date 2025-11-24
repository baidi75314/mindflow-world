
import { CharacterData, BattleResult } from "../types";

// =================配置区域 (Configuration)=================

// 1. 硅基流动 (SiliconFlow) API 地址
const API_BASE_URL = "https://api.siliconflow.cn/v1"; 

// 2. 文本生成模型名称 (DeepSeek V3)
const TEXT_MODEL_NAME = "deepseek-ai/DeepSeek-V3";

// 3. 图片生成模型名称 (FLUX.1-schnell)
const IMAGE_MODEL_NAME = "black-forest-labs/FLUX.1-schnell";

// 4. 视觉模型名称 (Qwen2-VL)
const VISION_MODEL_NAME = "Qwen/Qwen2-VL-72B-Instruct"; 

// =========================================================

const getHeaders = (apiKey?: string) => {
  // 修复核心：坚决移除 process.env.API_KEY
  const defaultKey = "sk-ngbiroksqattysleywrpqvhpizkydsevfacplmnjzjllogsp";
  const key = (apiKey && apiKey.trim() !== "") ? apiKey : defaultKey;
  const token = key.startsWith("Bearer ") ? key : `Bearer ${key}`;
  
  return {
    "Content-Type": "application/json",
    "Authorization": token
  };
};

// 辅助函数：尝试解析 JSON
const parseJSON = (text: string) => {
  try {
    return JSON.parse(text);
  } catch (e) {
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
    if (jsonMatch && jsonMatch[1]) {
      try {
        return JSON.parse(jsonMatch[1]);
      } catch (e2) {
        console.error("Failed to parse extracted JSON", e2);
      }
    }
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      try {
        return JSON.parse(text.substring(start, end + 1));
      } catch (e3) {
         console.error("Failed to parse substring JSON", e3);
      }
    }
    throw new Error("API返回的内容不是有效的JSON格式。AI原始内容: " + text.substring(0, 50) + "...");
  }
};

// 1. Generate Initial Text
export const generateCharacterText = async (
  worldView: string,
  protagonist: string,
  enemy: string,
  appearance: string,
  apiKey?: string
): Promise<CharacterData> => {
  
  const systemPrompt = `
    你是一个专业的RPG游戏角色设计师。
    请严格按照 JSON 格式输出角色设定。
    不要输出任何多余的废话、Markdown 标记或代码块符号。直接输出 JSON 字符串。
    
    输出 JSON 结构必须包含以下字段:
    {
      "name": "角色名字 (必须强制使用中文汉字，禁止使用英文名)",
      "title": "称号 (中文)",
      "world": "一句话概括当前世界观设定(20字以内)",
      "description": "详细的英文外貌提示词(Prompt)，用于AI画图，必须强制包含 'Japanese Anime Style', 'Shonen Style', 'Cel Shaded' 等风格描述",
      "backstory": "100字左右的中文背景故事",
      "stats": { "strength": 1-100, "intelligence": 1-100, "creativity": 1-100, "charisma": 1-100, "luck": 1-100 },
      "skills": [
        { "name": "技能名", "power": 战斗力数值(整数), "description": "技能描述" },
        { "name": "技能名", "power": 战斗力数值(整数), "description": "技能描述" },
        { "name": "技能名", "power": 战斗力数值(整数), "description": "技能描述" }
      ]
    }
  `;

  const userPrompt = `
    世界观: ${worldView || "未知奇幻世界"}
    角色原型: ${protagonist || "冒险者"}
    宿敌/目标: ${enemy || "存活"}
    外貌要求: ${appearance || "由你自由发挥，要帅气/美丽"}
    
    请生成该角色的详细 JSON 数据。
    重要指示：
    1. 角色名字(name)必须是中文！例如"龙马"而不是"Ryoma"。
    2. 外貌描述(description)字段必须翻译成英文，并且是典型的日本热血动漫风格。
  `;

  try {
    const response = await fetch(`${API_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: getHeaders(apiKey),
      body: JSON.stringify({
        model: TEXT_MODEL_NAME,
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
        ],
        temperature: 0.7, 
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Text API Error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) throw new Error("API 返回内容为空");
    
    return parseJSON(content) as CharacterData;

  } catch (error) {
    console.error("Text Gen Error:", error);
    throw error;
  }
};

// 2. Refine/Modify Character
export const refineCharacterText = async (
  currentData: CharacterData,
  instructions: string,
  apiKey?: string
): Promise<CharacterData> => {
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { imageUrl, ...dataWithoutImage } = currentData as any;

  const systemPrompt = `
    你是一个角色设计师。
    请根据用户的指令修改角色 JSON 数据。
    必须严格返回完整的 JSON 格式，保持原有结构不变。
    不要输出 Markdown 标记。
    如果用户修改了外貌，请更新 'description' 字段为新的英文 Prompt。
    名字必须保持中文。
  `;

  const userPrompt = `
    当前数据: ${JSON.stringify(dataWithoutImage)}
    修改指令: "${instructions}"
    请输出修改后的完整 JSON。
  `;

  try {
    const response = await fetch(`${API_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: getHeaders(apiKey),
      body: JSON.stringify({
        model: TEXT_MODEL_NAME,
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Refine API Error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) throw new Error("API 返回内容为空");

    return parseJSON(content) as CharacterData;
  } catch (error) {
    console.error("Refine Error:", error);
    throw error;
  }
};

// 3. Generate Character Image (FLUX Version)
export const generateCharacterImage = async (visualDescription: string, apiKey?: string): Promise<string> => {
  const prompt = `
    anime style, 2d, cel shaded, flat color,
    masterpiece, best quality, 
    ${visualDescription},
    white background, character sheet, concept art
  `;

  try {
    const response = await fetch(`${API_BASE_URL}/images/generations`, {
      method: "POST",
      headers: getHeaders(apiKey),
      body: JSON.stringify({
        model: IMAGE_MODEL_NAME,
        prompt: prompt,
        image_size: "1024x1024",
        batch_size: 1,
        num_inference_steps: 20, 
        guidance_scale: 7.5
      }),
    });

    if (!response.ok) {
        const errText = await response.text();
        console.warn("Image API Warning (will skip image):", errText);
        return ""; 
    }

    const data = await response.json();
    const item = data.data?.[0];
    
    if (item?.url) {
        try {
            const imgRes = await fetch(item.url);
            const blob = await imgRes.blob();
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(blob);
            });
        } catch (e) {
            console.warn("CORS blocked image download, returning URL directly.", e);
            return item.url;
        }
    }
    
    return "";
  } catch (error) {
    console.error("Image Gen Error (Non-blocking):", error);
    return "";
  }
};

// 4. Simulate Battle (Vision API - Qwen2-VL)
export const simulateBattle = async (img1Base64: string, img2Base64: string, apiKey?: string): Promise<BattleResult> => {
    const prompt = `
      你是一位热血的格斗比赛解说员。
      
      我给你提供了两张“角色属性卡”的图片。
      请你：
      1. 识别左边图片(选手A)和右边图片(选手B)的角色名字、属性数值(雷达图)和技能(战斗力)。
      2. 模拟一场精彩的回合制对战。描述双方如何使用卡片上的技能进行攻击和防御。
      3. 必须在战斗中体现具体的伤害程度。
      4. 战斗过程要跌宕起伏，至少3-5个回合。
      5. 最后判定胜负。

      输出要求：
      请直接输出精彩的战斗解说文本。
      在文本的最后一行，必须严格按照此格式输出胜利者：
      [[WINNER: LEFT]] 或 [[WINNER: RIGHT]] 或 [[WINNER: DRAW]]
      (LEFT代表第一张图的角色，RIGHT代表第二张图的角色)
    `;

    try {
        const response = await fetch(`${API_BASE_URL}/chat/completions`, {
            method: "POST",
            headers: getHeaders(apiKey),
            body: JSON.stringify({
                model: VISION_MODEL_NAME, 
                messages: [
                    {
                        role: "user",
                        content: [
                            { type: "text", text: prompt },
                            { type: "image_url", image_url: { url: img1Base64 } },
                            { type: "image_url", image_url: { url: img2Base64 } }
                        ]
                    }
                ],
                max_tokens: 1024
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`Battle API Error: ${response.status} - ${errText}`);
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || "裁判似乎睡着了，没有结果。";

        let winner: 'left' | 'right' | 'draw' = 'draw';
        if (content.includes('[[WINNER: LEFT]]')) winner = 'left';
        else if (content.includes('[[WINNER: RIGHT]]')) winner = 'right';
        else if (content.includes('[[WINNER: DRAW]]')) winner = 'draw';

        const cleanLog = content
            .replace(/\[\[WINNER: LEFT\]\]/g, '')
            .replace(/\[\[WINNER: RIGHT\]\]/g, '')
            .replace(/\[\[WINNER: DRAW\]\]/g, '')
            .trim();

        return { log: cleanLog, winner };

    } catch (error) {
        console.error("Battle Simulation Error:", error);
        throw error;
    }
}
