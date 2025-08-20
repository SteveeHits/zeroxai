"use server";

import { summarizeDocument, SummarizeDocumentInput, SummarizeDocumentOutput } from "@/ai/flows/summarize-document";
import { z } from "zod";

const SummarizeActionInput = z.object({
  documentContent: z.string().min(1, { message: "Document content cannot be empty." }),
});

export async function summarizeAction(input: SummarizeDocumentInput): Promise<SummarizeDocumentOutput> {
  const validatedInput = SummarizeActionInput.safeParse(input);

  if (!validatedInput.success) {
    const errorMessages = validatedInput.error.errors.map((e) => e.message).join(", ");
    throw new Error(`Invalid input: ${errorMessages}`);
  }

  try {
    const result = await summarizeDocument(validatedInput.data);
    return result;
  } catch (error) {
    console.error("Error in summarizeAction:", error);
    // Re-throw a generic error to not expose internal details to the client.
    throw new Error("Failed to summarize the document.");
  }
}
