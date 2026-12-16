# Learnium content ingestion

## Scope

The `data-ingestion` OpenCode agent prepares MCQ content for CBSE Classes 10, 11, and 12, plus CUET. It is deliberately restricted to content files and cannot import data, commit, push, deploy, or read secrets.

## Starting the agent

In OpenCode, start a new session and choose **data-ingestion** from the agent picker. Example request:

```text
Add 30 original CBSE Class 10 Science MCQs for Light – Reflection and Refraction.
Use one complete canonical chapter JSON file, run validation, and do not seed MongoDB or commit.
```

For PYQs, supply an approved source:

```text
Add verified Class 12 Physics Current Electricity PYQs from this approved source: <URL or document>.
Record source and year verification in the source ledger. Do not import or commit.
```

## Data format

Every file under `backend/src/seed/data/` represents exactly one complete chapter question bank:

```json
{
  "exam": { "name": "Class 12", "slug": "class-12" },
  "subject": { "name": "Physics", "slug": "physics" },
  "chapter": { "name": "Current Electricity", "slug": "current-electricity", "orderIndex": 3 },
  "questions": [
    {
      "questionText": "...",
      "questionType": "mcq",
      "options": [
        { "id": "A", "text": "..." },
        { "id": "B", "text": "..." },
        { "id": "C", "text": "..." },
        { "id": "D", "text": "..." }
      ],
      "correctOption": "A",
      "explanation": "...",
      "difficulty": "easy",
      "tags": ["topic"]
    }
  ]
}
```

The loader deletes and replaces every question for a chapter when importing its file. Never split one chapter across multiple JSON files or import a partial replacement accidentally.

## Validation

Run this from `backend/` before reviewing content:

```bash
npm run validate:content
```

It validates JSON structure, effective slugs, exactly one file per chapter, duplicate question text within a chapter, four `A–D` choices, valid answers, explanations, difficulty, tags, and year values. A non-zero exit code means content must not be imported.

## Review and import

1. Ask the agent for its validation and coverage report.
2. Review questions, explanations, source records, and any flags.
3. Commit approved content through a normal Build session.
4. Back up the intended MongoDB database.
5. Only with explicit approval, run `npm run seed:content` from `backend/` using the intended database environment.

Do not run the destructive `npm run seed` script in production; it removes exams, subjects, chapters, and questions.
