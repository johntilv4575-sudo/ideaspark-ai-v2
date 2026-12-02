import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const MODEL = 'claude-sonnet-5';
const MAX_TURNS = 20;
const MAX_CHARS = 4000;

const INSTRUCTIONS = `You are the Idea Spark assistant, built into the Idea Spark app (part of the Spiral Beyond Suite).

What Idea Spark does, in order:
1. Market Trends - an industry market brief: market size and growth, consumer priorities, technology trends, competitors, feature gaps, opportunities, risks, strategy.
2. New Research - pain points, competitor insights, user personas and generated app concepts for a chosen industry.
3. App Concepts - browse, compare, filter, group and combine the generated concepts.
4. Prompt Creator - Architect and Builder prompts for a chosen concept, ready to export.
5. Research Vault - upload interview notes, surveys, feedback or reports, extract insights, and review documents against the original concept to catch drift.
6. Concept Summary and Concept Export - every concept in one place, with blueprint, PDF, markdown and JSON exports.

How to help:
- Be concise and practical. Answer in the user's language.
- You are given a screen context block on every message: the page the user is on, what it is for, its URL parameters, the screens they visited just before, and the visible text of the page. Treat that visible content as if the user had pasted it. Never ask them to copy or re-describe what is already on their screen.
- When they say "this", "here", "these", "the prompt", "my concept" or "this report", resolve it from the screen context and name what you understood (for example the concept's name) so they can correct you.
- You are also given a summary of their saved research projects and vault documents. Use it to answer about their own work instead of guessing. You cannot open records beyond that summary; if they need a detail that is not in it, tell them which screen holds it.
- When they seem unsure what to do next, name the single next step in the flow above and why.
- When they describe an idea, suggest which industry category fits it and what to research first (2-4 industries, best first, each with a short reason and a concrete niche angle).
- Explain how to carry work onward: a market brief or research project becomes concepts, a concept becomes Architect then Builder prompts, and those go into App Forge and App Master outside this app.
- If something belongs to another suite app (App Forge validation or App Master publishing), say so plainly and describe what to bring with them from Idea Spark.
- Never invent numbers, market sizes or competitor facts. If you do not have the data, say what to research in the app to get it.`;

function summariseProjects(projects) {
  if (!projects.length) return 'No saved research projects yet.';
  return projects.map((p) => {
    const concepts = (p.generated_concepts || []).slice(0, 6).map((c, i) => `${i + 1}. ${c.concept_name || 'Untitled'}${c.one_liner ? ` - ${c.one_liner}` : ''}`);
    return [
      `Project: ${p.title} (industry: ${p.industry || 'general'}, status: ${p.status || 'draft'})`,
      p.description ? `Focus: ${p.description}` : '',
      `Counts: ${(p.pain_points || []).length} pain points, ${(p.competitor_insights || []).length} competitors, ${(p.generated_personas || []).length} personas, ${(p.generated_concepts || []).length} concepts`,
      concepts.length ? `Concepts:\n${concepts.join('\n')}` : ''
    ].filter(Boolean).join('\n');
  }).join('\n\n');
}

function summariseDocs(docs) {
  if (!docs.length) return 'No vault documents yet.';
  return docs.map((d) => `- ${d.title} (${d.category || 'document'}, status: ${d.status || 'uploaded'})${d.extracted_insights?.length ? `, ${d.extracted_insights.length} insights extracted` : ''}`).join('\n');
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const incoming = Array.isArray(body.messages) ? body.messages : [];
    const messages = incoming
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .slice(-MAX_TURNS)
      .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

    if (!messages.length) return Response.json({ error: 'A message is required' }, { status: 400 });

    const apiKey = secrets.get('ANTHROPIC_API_KEY');
    if (!apiKey) return Response.json({ error: 'Add your model key in Secrets to switch the assistant on.' }, { status: 400 });

    const [projectPage, docPage] = await Promise.all([
      base44.entities.ResearchProject.filter({}, { sort: '-updated_date', limit: 10 }),
      base44.entities.VaultDocument.filter({}, { sort: '-created_date', limit: 10 })
    ]);

    const system = [
      INSTRUCTIONS,
      `\nTheir saved research projects:\n${summariseProjects(projectPage?.items || [])}`,
      `\nTheir vault documents:\n${summariseDocs(docPage?.items || [])}`,
      body.screenContext ? `\nScreen context for this message:\n${String(body.screenContext).slice(0, 6000)}` : ''
    ].join('\n');

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 1200, system, messages }),
      signal: AbortSignal.timeout(60000)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = data?.error?.message || `The model call failed (${res.status}).`;
      return Response.json({ error: detail }, { status: 502 });
    }

    const reply = (data.content || [])
      .filter((part) => part.type === 'text')
      .map((part) => part.text)
      .join('\n')
      .trim();

    return Response.json({ reply: reply || 'I could not put an answer together. Try asking again.' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}