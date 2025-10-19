import OpenAI from "openai";

// Using OpenAI blueprint - the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateArticleFromTranscript(
  transcript: Array<{ role: "interviewer" | "user"; content: string }>,
  interviewerType: string,
  duration: number
): Promise<{ title: string; content: string }> {
  const transcriptText = transcript
    .map((msg) => `${msg.role === "user" ? "Interviewee" : "Interviewer"}: ${msg.content}`)
    .join("\n\n");

  const prompt = `You are a professional writer tasked with creating an engaging article from an interview transcript. 

Interview Type: ${interviewerType.replace("-", " ")}
Duration: ${Math.floor(duration / 60)} minutes

Here is the interview transcript:

${transcriptText}

Please create a well-written article that:
1. Has an engaging, descriptive title
2. Captures the key insights and themes from the conversation
3. Uses proper narrative structure with an introduction, body, and conclusion
4. Includes relevant quotes from the interviewee
5. Is written in a professional, journalistic style
6. Is approximately 500-800 words

Respond with JSON in this exact format:
{
  "title": "The article title",
  "content": "The full article content with proper paragraphs"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert article writer and journalist who creates compelling narratives from interview transcripts.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 8192,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      title: result.title || "Interview Article",
      content: result.content || "",
    };
  } catch (error) {
    console.error("Error generating article:", error);
    throw new Error("Failed to generate article");
  }
}

export { openai };
