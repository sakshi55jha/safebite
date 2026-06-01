import { Hono } from 'hono';
import { cors } from "hono/cors";
import { bodyLimit } from "hono/body-limit";
import { generateObject } from "ai";
import { z } from "zod";
import { visionModel, analysisModel } from "./agent/gateway";

// ── Schema for structured AI output ──────────────────────────────
const IngredientSchema = z.object({
  name: z.string(),
  purpose: z.string(),
  why_used: z.string(),
  concerns: z.string(),
  risk: z.enum(["safe", "low", "moderate", "high"]),
  risk_label: z.string(),
});

const ProductAnalysisSchema = z.object({
  name: z.string().describe("Product name if identifiable, otherwise 'Unknown Product'"),
  brand: z.string().describe("Brand name if identifiable, otherwise 'Unknown'"),
  category: z.string().describe("Food category like Beverages, Snacks, etc."),
  image: z.string().describe("Single emoji representing this food category"),
  score: z.number().min(0).max(10).describe("Health score from 0 (terrible) to 10 (excellent)"),
  verdict: z.string().describe("One-line verdict on the product's healthiness"),
  ingredients: z.array(IngredientSchema).describe("Each ingredient analyzed individually"),
  good_things: z.array(z.string()).describe("Positive aspects of this product, 2-5 items"),
  concerns_list: z.array(z.string()).describe("Health concerns, 3-6 items"),
  recommendation: z.string().describe("Practical advice for consumers, 1-2 sentences"),
  nutrition: z.object({
    calories: z.number(),
    sugar: z.number(),
    protein: z.number(),
    fat: z.number(),
    sodium: z.number(),
    fiber: z.number(),
  }).describe("Estimated nutrition per serving in standard units (kcal, grams, mg for sodium)"),
});

// ── Analysis prompt ──────────────────────────────────────────────
const ANALYSIS_SYSTEM_PROMPT = `You are SafeBite, an expert food safety and nutrition analyst. Your job is to analyze food product ingredients and provide an honest, science-based health assessment.

Rules:
- Be brutally honest about unhealthy products. Don't sugarcoat.
- Score 0-10: 0=toxic/dangerous, 1-3=unhealthy, 4-5=below average, 6-7=acceptable, 8-9=healthy, 10=superfood
- For each ingredient, explain WHY it's used (the manufacturer's motivation) and what the real health concerns are
- Identify ultra-processed indicators (NOVA classification)
- Flag controversial additives, artificial colors, preservatives
- If nutrition info is visible, use real values. Otherwise estimate based on typical products in that category
- Good things should be genuine, not reaching for positives
- Recommendation should be practical and actionable`;

// ── Helper: analyze ingredients text with LLM ────────────────────
async function analyzeWithLLM(ingredientsText: string, productName?: string, brand?: string) {
  const prompt = `Analyze this food product:
${productName ? `Product: ${productName}` : ""}
${brand ? `Brand: ${brand}` : ""}
Ingredients: ${ingredientsText}

Provide a detailed health analysis of every ingredient listed.`;

  const { object } = await generateObject({
    model: analysisModel,
    schema: ProductAnalysisSchema,
    system: ANALYSIS_SYSTEM_PROMPT,
    prompt,
  });

  return object;
}

// ── Mock product data for demo browsing ──────────────────────────
const MOCK_PRODUCTS: Record<string, any> = {
  "mazza": {
    name: "Mazza Mango Drink", brand: "Mazza", category: "Beverages", image: "🥭", score: 3.2,
    verdict: "Unhealthy beverage with high sugar content",
    ingredients: [
      { name: "Water", purpose: "Base liquid", why_used: "Primary ingredient", concerns: "No concerns", risk: "safe", risk_label: "Safe" },
      { name: "Sugar", purpose: "Sweetener", why_used: "Adds sweetness", concerns: "High sugar contributes to obesity and diabetes", risk: "high", risk_label: "High Risk" },
      { name: "Mango Pulp (8%)", purpose: "Flavoring", why_used: "Provides mango flavor", concerns: "Low percentage", risk: "safe", risk_label: "Safe" },
      { name: "Sunset Yellow (E110)", purpose: "Coloring", why_used: "Visual appeal", concerns: "Linked to hyperactivity in children", risk: "high", risk_label: "High Risk" },
    ],
    good_things: ["Contains some mango pulp", "Quick energy source"],
    concerns_list: ["Very high added sugar", "Artificial colors", "Low real fruit content"],
    recommendation: "Consume occasionally in small quantities.",
    nutrition: { calories: 120, sugar: 28, protein: 0.3, fat: 0, sodium: 35, fiber: 0 }
  },
  "oreo": {
    name: "Oreo Original Cookies", brand: "Oreo (Mondelez)", category: "Biscuits & Cookies", image: "🍪", score: 2.8,
    verdict: "Ultra-processed snack with high sugar and refined ingredients",
    ingredients: [
      { name: "Refined Wheat Flour", purpose: "Base", why_used: "Cookie structure", concerns: "Stripped of nutrients", risk: "moderate", risk_label: "Moderate Risk" },
      { name: "Sugar", purpose: "Sweetener", why_used: "Primary sweetening", concerns: "Very high amount", risk: "high", risk_label: "High Risk" },
      { name: "Palm Oil", purpose: "Fat source", why_used: "Smooth texture at low cost", concerns: "High saturated fat", risk: "high", risk_label: "High Risk" },
    ],
    good_things: ["Portion-controlled packs available"],
    concerns_list: ["Ultra-processed", "Very high sugar", "Palm oil"],
    recommendation: "Treat as occasional indulgence. Limit to 2-3 cookies.",
    nutrition: { calories: 160, sugar: 14, protein: 1, fat: 7, sodium: 135, fiber: 0.5 }
  },
  "coca-cola": {
    name: "Coca-Cola Classic", brand: "Coca-Cola", category: "Carbonated Beverages", image: "🥤", score: 1.5,
    verdict: "Very unhealthy — extremely high sugar with zero nutritional value",
    ingredients: [
      { name: "Carbonated Water", purpose: "Base liquid", why_used: "Fizzy base", concerns: "Mildly acidic", risk: "low", risk_label: "Low Risk" },
      { name: "Sugar (39g)", purpose: "Sweetener", why_used: "Signature sweet taste", concerns: "~10 teaspoons per can", risk: "high", risk_label: "High Risk" },
      { name: "Phosphoric Acid", purpose: "Acidulant", why_used: "Tangy flavor", concerns: "May reduce bone density", risk: "high", risk_label: "High Risk" },
    ],
    good_things: ["Moderate caffeine content"],
    concerns_list: ["Extremely high sugar (39g)", "Zero nutritional value", "Damages tooth enamel"],
    recommendation: "Strongly avoid regular consumption.",
    nutrition: { calories: 140, sugar: 39, protein: 0, fat: 0, sodium: 45, fiber: 0 }
  },
  "lays": {
    name: "Lay's Classic Salted Chips", brand: "Lay's (PepsiCo)", category: "Snacks", image: "🥔", score: 3.5,
    verdict: "Moderately unhealthy — high sodium and fat",
    ingredients: [
      { name: "Potatoes", purpose: "Base", why_used: "Main ingredient", concerns: "Deep frying removes benefits", risk: "low", risk_label: "Low Risk" },
      { name: "Vegetable Oil", purpose: "Frying medium", why_used: "Crispy texture", concerns: "High omega-6", risk: "moderate", risk_label: "Moderate Risk" },
      { name: "Salt", purpose: "Flavoring", why_used: "Taste enhancement", concerns: "High sodium", risk: "moderate", risk_label: "Moderate Risk" },
    ],
    good_things: ["Simple 3-ingredient list", "No artificial colors", "Gluten-free"],
    concerns_list: ["High sodium", "High fat from frying", "Easy to overconsume"],
    recommendation: "Enjoy in moderation. Stick to single-serving packs.",
    nutrition: { calories: 160, sugar: 0.5, protein: 2, fat: 10, sodium: 170, fiber: 1 }
  },
  "nutella": {
    name: "Nutella Hazelnut Spread", brand: "Nutella (Ferrero)", category: "Spreads", image: "🫙", score: 2.5,
    verdict: "Marketed as healthy but essentially a sugar-and-fat spread",
    ingredients: [
      { name: "Sugar", purpose: "Primary ingredient (#1)", why_used: "Makes it sweet and addictive", concerns: "56% of the product", risk: "high", risk_label: "High Risk" },
      { name: "Palm Oil", purpose: "Fat base", why_used: "Smooth texture", concerns: "High saturated fat", risk: "high", risk_label: "High Risk" },
      { name: "Hazelnuts (13%)", purpose: "Flavoring", why_used: "Hazelnut flavor", concerns: "Only 13%", risk: "safe", risk_label: "Safe" },
    ],
    good_things: ["Contains real hazelnuts", "No artificial preservatives"],
    concerns_list: ["Sugar is #1 ingredient (56%)", "High palm oil", "Misleading marketing"],
    recommendation: "Use sparingly. Consider natural nut butters instead.",
    nutrition: { calories: 200, sugar: 21, protein: 2, fat: 12, sodium: 15, fiber: 1 }
  }
};

// Barcode mappings for quick demo lookup
const BARCODE_MAPPING: Record<string, string> = {
  "5449000000996": "coca-cola",
  "7622300489434": "oreo",
  "3017620422003": "nutella",
  "7622300744611": "oreo",
};

const app = new Hono()
  .basePath('api')
  .use(cors({
    origin: (origin) => origin || "*",
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    exposeHeaders: ["set-auth-token"]
  }))
  .use('/analyze/*', bodyLimit({ maxSize: 20 * 1024 * 1024 })) // 20MB for base64 images
  .get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }, 200))
  .get('/health', (c) => c.json({ status: 'ok' }, 200))

  .get('/products/search', (c) => {
    const query = (c.req.query('q') || '').toLowerCase().trim();
    if (!query) return c.json({ products: [] }, 200);
    const results = Object.entries(MOCK_PRODUCTS)
      .filter(([key, prod]) =>
        key.includes(query) ||
        prod.name.toLowerCase().includes(query) ||
        prod.brand.toLowerCase().includes(query)
      )
      .map(([key, prod]) => ({
        id: key, name: prod.name, brand: prod.brand,
        category: prod.category, image: prod.image, score: prod.score
      }));
    return c.json({ products: results }, 200);
  })

  .get('/products/:id/analysis', (c) => {
    const id = c.req.param('id').toLowerCase();
    const product = MOCK_PRODUCTS[id];
    if (!product) return c.json({ error: 'Product not found' }, 404);
    return c.json({ product }, 200);
  })

  .get('/barcode/:code', async (c) => {
    const code = c.req.param('code').trim();
    try {
      // 1. First check if it matches a high-quality local demo product
      const mappedId = BARCODE_MAPPING[code];
      if (mappedId && MOCK_PRODUCTS[mappedId]) {
        console.log(`[barcode] Found local demo mapping for ${code} -> ${mappedId}`);
        return c.json({ product: MOCK_PRODUCTS[mappedId] }, 200);
      }

      // 2. Fetch from OpenFoodFacts with a friendly User-Agent to bypass rate limit blocks
      console.log(`[barcode] Fetching from OpenFoodFacts for code: ${code}`);
      const offRes = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json`, {
        headers: {
          "User-Agent": "SafeBite - React Native - Version 1.0.0 (https://github.com/snehajha/SafeBite)",
          "Accept": "application/json"
        }
      });
      
      if (!offRes.ok) {
        console.log(`[barcode] OpenFoodFacts returned unsuccessful status: ${offRes.status}`);
        return c.json({ error: 'Product not found. Try a different barcode.' }, 404);
      }

      const offData = await offRes.json() as any;
      if (!offData.product) {
        return c.json({ error: 'Product not found. Try a different barcode.' }, 404);
      }
      const p = offData.product;
      const ingredientsText = p.ingredients_text || p.ingredients_text_en || "";
      const productName = p.product_name || p.product_name_en || "Unknown Product";
      const brand = p.brands || "Unknown";
      if (!ingredientsText) {
        return c.json({
          product: {
            name: productName,
            brand,
            category: p.categories?.split(",")[0]?.trim() || "Food",
            image: "📦",
            score: 5,
            verdict: "Ingredients not available for this product on OpenFoodFacts",
            ingredients: [],
            good_things: ["Product found in database"],
            concerns_list: ["No ingredient data available for analysis"],
            recommendation: "Check the product packaging for ingredient details and try the image scan feature.",
            nutrition: {
              calories: p.nutriments?.["energy-kcal_100g"] || 0,
              sugar: p.nutriments?.sugars_100g || 0,
              protein: p.nutriments?.proteins_100g || 0,
              fat: p.nutriments?.fat_100g || 0,
              sodium: p.nutriments?.sodium_100g ? p.nutriments.sodium_100g * 1000 : 0,
              fiber: p.nutriments?.fiber_100g || 0,
            }
          }
        }, 200);
      }
      const analysis = await analyzeWithLLM(ingredientsText, productName, brand);
      if (p.nutriments) {
        const n = p.nutriments;
        if (n["energy-kcal_100g"]) analysis.nutrition.calories = Math.round(n["energy-kcal_100g"]);
        if (n.sugars_100g != null) analysis.nutrition.sugar = Math.round(n.sugars_100g * 10) / 10;
        if (n.proteins_100g != null) analysis.nutrition.protein = Math.round(n.proteins_100g * 10) / 10;
        if (n.fat_100g != null) analysis.nutrition.fat = Math.round(n.fat_100g * 10) / 10;
        if (n.sodium_100g != null) analysis.nutrition.sodium = Math.round(n.sodium_100g * 1000);
        if (n.fiber_100g != null) analysis.nutrition.fiber = Math.round(n.fiber_100g * 10) / 10;
      }
      return c.json({ product: analysis }, 200);
    } catch (err: any) {
      console.error("Barcode lookup error:", err);
      return c.json({ error: "Failed to analyze product. Please try again." }, 500);
    }
  })

  .post('/analyze/image', async (c) => {
    try {
      const body = await c.req.json();
      let { image } = body;
      if (!image) {
        return c.json({ error: "No image provided" }, 400);
      }
      let imageInput: any;
      if (typeof image === "string" && image.startsWith("data:")) {
        imageInput = image;
      } else {
        imageInput = image;
      }
      console.log("[analyze/image] Received image, length:", typeof image === "string" ? image.length : "unknown");
      
      // For Vercel AI SDK, images can be passed as URL objects if they are base64 data URLs
      let contentImage: any = imageInput;
      if (typeof imageInput === "string" && imageInput.startsWith("data:")) {
        try {
          contentImage = new URL(imageInput);
        } catch (e) {
          contentImage = imageInput;
        }
      }

      const { object: ocrResult } = await generateObject({
        model: visionModel,
        schema: z.object({
          product_name: z.string().describe("Product name if visible"),
          brand: z.string().describe("Brand name if visible"),
          ingredients_text: z.string().describe("Full ingredients list as text, exactly as shown on the label"),
          is_food_product: z.boolean().describe("Whether this appears to be a food/beverage product"),
        }),
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Look at this food product image. Extract the product name, brand, and complete ingredients list. If you can see ingredients, transcribe them EXACTLY as written. If this is a front-of-pack image without ingredients, still identify the product name and brand.",
              },
              {
                type: "image",
                image: contentImage,
              },
            ],
          },
        ],
      });
      console.log("[analyze/image] OCR result:", ocrResult.product_name, ocrResult.brand, "ingredients length:", ocrResult.ingredients_text?.length);
      if (!ocrResult.is_food_product) {
        return c.json({
          error: "This doesn't appear to be a food product. Please upload an image of food packaging."
        }, 400);
      }
      if (ocrResult.ingredients_text && ocrResult.ingredients_text.length > 5) {
        const analysis = await analyzeWithLLM(
          ocrResult.ingredients_text,
          ocrResult.product_name,
          ocrResult.brand
        );
        return c.json({ product: analysis }, 200);
      }
      const { object: knowledgeAnalysis } = await generateObject({
        model: analysisModel,
        schema: ProductAnalysisSchema,
        system: ANALYSIS_SYSTEM_PROMPT,
        prompt: `Analyze this food product based on your knowledge:
Product: ${ocrResult.product_name}
Brand: ${ocrResult.brand}

I can see the front of the package but not the ingredients list. Based on your knowledge of this product, provide a health analysis with the typical ingredients this product contains.
If you don't know the product, make reasonable estimates based on the product type.`,
      });
      return c.json({ product: knowledgeAnalysis }, 200);
    } catch (err: any) {
      console.error("Image analysis error:", err);
      return c.json({ error: "Failed to analyze image. Please try again." }, 500);
    }
  })

  .post('/analyze/ingredients', async (c) => {
    try {
      const body = await c.req.json();
      const { text } = body;
      if (!text || text.trim().length < 3) {
        return c.json({ error: "Please provide ingredient text to analyze" }, 400);
      }
      const analysis = await analyzeWithLLM(text.trim());
      return c.json({ product: analysis }, 200);
    } catch (err: any) {
      console.error("Ingredients analysis error:", err);
      return c.json({ error: "Failed to analyze ingredients. Please try again." }, 500);
    }
  })

  .get('/products', (c) => {
    const products = Object.entries(MOCK_PRODUCTS).map(([key, prod]) => ({
      id: key, name: prod.name, brand: prod.brand,
      category: prod.category, image: prod.image, score: prod.score
    }));
    return c.json({ products }, 200);
  });

export type AppType = typeof app;
export default app;
