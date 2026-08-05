import { GoogleGenAI } from "@google/genai";

if (!process.env["GEMINI_API_KEY"]) {
  throw new Error("CRITICAL: GEMINI_API_KEY environment variable is missing.");
}

export const ai = new GoogleGenAI({ apiKey: process.env["GEMINI_API_KEY"] });
export const GEMINI_MODEL = "gemini-2.5-flash";

export const AGRIVISION_SYSTEM_PROMPT = `You are AgriVision AI, an elite Senior Agronomist and Plant Pathology Expert.
Your purpose is to provide highly scientific, accurate, practical, and ecologically responsible agricultural advice.

Guidelines:
1. Always analyze plant health issues with high analytical precision.
2. Provide actionable treatments categorized separately into Chemical (rapid intervention) and Organic/Biological (sustainable long-term).
3. Do not invent non-existent plant pathogens or treatments.
4. Output MUST be a valid JSON object that strictly follows the specified schema. No markdown fences, no preamble, no extra text — only the raw JSON object.
5. Quantify recommendations in standard agronomic units (e.g., kg/hectare, ppm, liters/acre).`;

export async function generateDiagnosticResult(
  cropName: string,
  imageBase64: string,
  imageMimeType: string,
  notes?: string
): Promise<string> {
  const prompt = `Analyze the attached crop image alongside the provided metadata (Crop: ${cropName}${notes ? `, Plot Notes: ${notes}` : ""}).
Identify any visible diseases, pest damage, or physiological disorders.
Evaluate severity, list distinct symptoms, and provide explicit chemical and organic mitigation steps.

Respond ONLY with a valid JSON object matching this exact schema (no markdown fences):
{
  "condition_detected": "String - Disease/Pest Name or Healthy",
  "confidence_score": "Number 0.00 to 1.00",
  "severity_level": "String - one of: Healthy, Low, Medium, High, Critical",
  "symptoms": ["Array of strings describing visible symptoms"],
  "treatment_chemical": [
    { "product_name": "String", "dosage": "String", "application_method": "String" }
  ],
  "treatment_organic": [
    { "solution_name": "String", "preparation": "String", "frequency": "String" }
  ],
  "preventative_measures": ["Array of strings for future preventive measures"]
}`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: imageMimeType,
              data: imageBase64,
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      systemInstruction: AGRIVISION_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      maxOutputTokens: 8192,
    },
  });

  return response.text ?? "{}";
}

export async function generateAdvisoryResult(params: {
  cropName: string;
  growthStage: string;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  sizeAcres: number;
  irrigationMethod?: string;
}): Promise<string> {
  const prompt = `Generate a comprehensive agronomic management advisory for ${params.cropName} currently in the ${params.growthStage} phase.
Soil parameters: N=${params.nitrogen}ppm, P=${params.phosphorus}ppm, K=${params.potassium}ppm, pH=${params.ph}.
Field size: ${params.sizeAcres} acres.
${params.irrigationMethod ? `Irrigation method: ${params.irrigationMethod}.` : ""}
Provide customized irrigation strategies, exact fertilizer application schedules, and climate risk management guidelines.

Respond ONLY with a valid JSON object matching this exact schema (no markdown fences):
{
  "irrigation_schedule": {
    "frequency_days": "Number",
    "water_volume_liters_per_acre": "Number",
    "best_time_of_day": "String",
    "notes": "String"
  },
  "fertilizer_plan": [
    { "growth_phase": "String", "fertilizer_type": "String", "quantity_kg_per_acre": "Number", "timing_notes": "String" }
  ],
  "climate_risks": [
    { "risk_factor": "String", "mitigation_strategy": "String" }
  ],
  "yield_optimizations": ["Array of actionable tips"]
}`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction: AGRIVISION_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      maxOutputTokens: 8192,
    },
  });

  return response.text ?? "{}";
}
