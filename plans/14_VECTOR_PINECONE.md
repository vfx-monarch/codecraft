# 14 — Vector Database (Pinecone)

## Purpose
Pinecone stores vector embeddings of all CyberVault course content.
Used by the Career Advisor Agent to find semantically relevant courses
when a learner asks about jobs, skills, or career paths.

## Index Setup
- Index name: cybervault-courses (set in PINECONE_INDEX_NAME env var)
- Dimensions: 1536 (matches OpenAI text-embedding-ada-002)
  OR 1024 if using Anthropic/Cohere embeddings — decide at setup
- Metric: cosine
- Environment: set in PINECONE_ENVIRONMENT env var

## What Gets Indexed
Each course is stored as a vector with metadata:
```typescript
type CourseVector = {
  id: string;           // course UUID from Supabase
  values: number[];     // embedding of title + description + lesson summaries
  metadata: {
    title: string;
    slug: string;
    difficulty: string;
    path: string;
    tools: string[];
    published: boolean;
  };
};
```

## Embedding Generation
When a course is published or updated, generate embedding and upsert to Pinecone.
Trigger: Supabase webhook on courses update where is_published = true.
n8n workflow handles this (add to Content Operations workflows).

```typescript
// /lib/pinecone/upsert.ts
import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";  // use OpenAI for embeddings only

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
const openai = new OpenAI();

export async function upsertCourse(course: Course) {
  const text = `${course.title}. ${course.description}. 
    Topics: ${course.lessons.map(l => l.title).join(", ")}`;

  const embeddingResponse = await openai.embeddings.create({
    model: "text-embedding-ada-002",
    input: text,
  });

  const index = pc.index(process.env.PINECONE_INDEX_NAME!);
  await index.upsert([{
    id: course.id,
    values: embeddingResponse.data[0].embedding,
    metadata: {
      title: course.title,
      slug: course.slug,
      difficulty: course.difficulty,
      path: course.path?.title ?? "",
      tools: course.tools ?? [],
      published: true,
    },
  }]);
}
```

## Querying (Career Advisor)
```typescript
// /lib/pinecone/query.ts
export async function queryCourseRecommendations(
  userMessage: string
): Promise<string> {
  const embeddingResponse = await openai.embeddings.create({
    model: "text-embedding-ada-002",
    input: userMessage,
  });

  const index = pc.index(process.env.PINECONE_INDEX_NAME!);
  const results = await index.query({
    vector: embeddingResponse.data[0].embedding,
    topK: 3,
    filter: { published: true },
    includeMetadata: true,
  });

  return results.matches
    .map(m => `- ${m.metadata?.title} (${m.metadata?.difficulty}): ${m.metadata?.path}`)
    .join("\n");
}
```

## When to Delete from Pinecone
- When course is unpublished: delete vector by course ID
- When course is deleted from Supabase: delete vector by course ID
Both triggered via Supabase webhooks → n8n → Pinecone delete API call.
