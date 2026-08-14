const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function submitAssessment(data: any) {
  try {
    const response = await fetch(`${API_BASE_URL}/assessment/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to submit assessment");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

export async function fetchAIExplanation(decisionData: any) {
  try {
    const response = await fetch(`${API_BASE_URL}/decision/explanation`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(decisionData),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch AI explanation");
    }

    return await response.json();
  } catch (error) {
    console.error("AI API Error:", error);
    throw error;
  }
}

export async function analyzeStress(payload: any) {
  try {
    const response = await fetch(`${API_BASE_URL}/stress/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Failed to analyze stress scenario");
    }

    return await response.json();
  } catch (error) {
    console.error("Stress API Error:", error);
    throw error;
  }
}

