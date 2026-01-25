import { Request, Response } from "express";
import Thumbnail from "../models/Thumbnail.js";
import axios from "axios";
import path from "node:path";
import fs from "fs";
import cloudinary from "../configs/Cloudinary.js";

/**
 * FREE Stable Diffusion XL model (Hugging Face)
 * No billing required
 */
const HF_MODEL =
  "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0";

// ---------------- Style prompts ----------------
const stylePrompts = {
  "Bold & Graphic":
    "eye-catching thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style",

  "Tech/Futuristic":
    "futuristic thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber-tech aesthetic, sharp lighting, high-tech atmosphere",

  Minimalist:
    "minimalist thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point",

  Photorealistic:
    "photorealistic thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field",

  Illustrated:
    "illustrated thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style",
};

// ---------------- Color schemes ----------------
const colorSchemeDescriptions = {
  vibrant:
    "vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette",

  sunset:
    "warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow",

  forest:
    "natural green tones, earthy colors, calm and organic palette, fresh atmosphere",

  neon:
    "neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow",

  purple:
    "purple-dominant color palette, magenta and violet tones, modern and stylish mood",

  monochrome:
    "black and white color scheme, high contrast, dramatic lighting, timeless aesthetic",

  ocean:
    "cool blue and teal tones, aquatic color palette, fresh and clean atmosphere",

  pastel:
    "soft pastel colors, low saturation, gentle tones, calm and friendly aesthetic",
};

// ---------------- Generate Image Task (Background) ----------------
const generateImageTask = async (thumbnailId: string, prompt: string) => {
  let filepath: string | null = null;

  console.log(`[Background] Starting generation for ${thumbnailId}`);

  try {
    // 3️⃣ Generate image using Hugging Face (FREE)
    if (!process.env.HUGGINGFACE_API_TOKEN) {
      throw new Error("HUGGINGFACE_API_TOKEN is missing in .env file");
    }

    console.log(`[Background] Calling Hugging Face API...`);
    const hfResponse = await axios.post(
      HF_MODEL,
      { inputs: prompt },
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_TOKEN}`,
          "Content-Type": "application/json",
          Accept: "image/png",
        },
        responseType: "arraybuffer",
        timeout: 180000,
      }
    );
    console.log(`[Background] Hugging Face response received. Size: ${hfResponse.data.length}`);

    const finalBuffer = Buffer.from(hfResponse.data);

    // 4️⃣ Save temporarily
    const filename = `final-output-${Date.now()}.png`;
    filepath = path.join("images", filename);

    fs.mkdirSync("images", { recursive: true });
    fs.writeFileSync(filepath, finalBuffer);
    console.log(`[Background] Saved temp file: ${filepath}`);

    // 5️⃣ Upload to Cloudinary
    console.log(`[Background] Uploading to Cloudinary...`);
    const uploadResult = await cloudinary.uploader.upload(filepath, {
      resource_type: "image",
    });
    console.log(`[Background] Cloudinary upload success: ${uploadResult.secure_url}`);

    // 6️⃣ Update DB
    await Thumbnail.findByIdAndUpdate(thumbnailId, {
      image_url: uploadResult.secure_url,
      isGenerating: false
    });
    console.log(`[Background] DB updated for ${thumbnailId}`);

  } catch (error: any) {
    console.error("[Background] Generation failed:", error);
    // Update DB to stop spinning
    await Thumbnail.findByIdAndUpdate(thumbnailId, {
      isGenerating: false,
    });
  } finally {
    // cleanup temp file
    if (filepath && fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }
  }
};

// ---------------- Generate Thumbnail ----------------
export const generateThumbnail = async (req: Request, res: Response) => {
  try {
    const { userId } = req.session;

    const {
      title,
      prompt: user_prompt,
      style,
      aspect_ratio,
      color_scheme,
      text_overlay,
    } = req.body;

    // Validation
    if (!process.env.HUGGINGFACE_API_TOKEN) {
      return res.status(500).json({ message: "Server configuration error: Missing API Token" });
    }

    // 1️⃣ Create DB record first (for polling)
    const thumbnail = await Thumbnail.create({
      userId,
      title,
      prompt_used: user_prompt,
      user_prompt,
      style,
      aspect_ratio,
      color_scheme,
      text_overlay,
      isGenerating: true,
    });

    console.log(`Thumbnail created: ${thumbnail._id}. Starting background task...`);

    // 2️⃣ Build prompt
    let prompt = `Create a ${stylePrompts[style as keyof typeof stylePrompts]
      } for "${title}". `;

    if (color_scheme) {
      prompt += `Use a ${colorSchemeDescriptions[
        color_scheme as keyof typeof colorSchemeDescriptions
      ]
        } color scheme. `;
    }

    if (user_prompt) {
      prompt += `Additional details: ${user_prompt}. `;
    }

    prompt +=
      "High contrast, clear subject, minimal clutter, professional YouTube thumbnail.";

    // 3️⃣ Start Background Task (Do not await)
    generateImageTask(thumbnail._id as string, prompt);

    // 4️⃣ Return immediately
    return res.json({
      message: "Thumbnail Generation Started",
      thumbnail,
    });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({
      message: error?.response?.data?.error || error.message,
    });
  }
};

// ---------------- Delete Thumbnail ----------------
export const deleteThumbnail = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.session;

    await Thumbnail.findByIdAndDelete({ _id: id, userId });

    res.json({ message: "Thumbnail Deleted Successfully" });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
