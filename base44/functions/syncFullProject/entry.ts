import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const AIRTABLE_API = 'https://api.airtable.com/v0';

async function createRecords(apiKey, baseId, tableName, records, opts = {}) {
  const createdIds = [];
  const batchSize = 10;
  const typecast = opts.typecast !== false;
  const warnings = opts.warnings;

  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize).map(r => ({ ...r }));
    let dropped = 0;

    // Retry without any field this base doesn't have, instead of losing the
    // whole table over one missing column.
    while (true) {
      const response = await fetch(`${AIRTABLE_API}/${baseId}/${encodeURIComponent(tableName)}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        // typecast resolves linked-record values by name; select options are
        // only ever created for tables that explicitly allow it.
        body: JSON.stringify({ records: batch.map(r => ({ fields: r })), typecast })
      });

      if (response.ok) {
        const data = await response.json();
        createdIds.push(...data.records.map(r => r.id));
        break;
      }

      const err = await response.json().catch(() => ({}));
      const message = err.error?.message || JSON.stringify(err);
      const unknownField = message.match(/Unknown field name: "([^"]+)"/);

      if (unknownField && dropped < 5) {
        const field = unknownField[1];
        batch.forEach(r => { delete r[field]; });
        dropped += 1;
        continue;
      }

      // Never let Airtable invent a category. Skip the value and flag it.
      if (!typecast && /select option/i.test(message) && batch.some(r => 'Industry' in r)) {
        const values = [...new Set(batch.map(r => r.Industry).filter(Boolean))];
        batch.forEach(r => { delete r.Industry; });
        warnings?.push(`Industry not in your Airtable options, left blank for confirmation: ${values.join(', ')}`);
        continue;
      }

      throw new Error(`Airtable error on "${tableName}": ${message}`);
    }
  }

  return createdIds;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const apiKey = Deno.env.get("AIRTABLE_API_KEY");
    if (!apiKey) {
      return Response.json({ error: 'AIRTABLE_API_KEY not configured' }, { status: 500 });
    }

    const { projectId, config } = await req.json();
    const { baseId, tables } = config;

    if (!baseId || !projectId) {
      return Response.json({ error: 'Missing baseId or projectId' }, { status: 400 });
    }

    // Validate baseId against user's saved configuration
    const userConfig = user.airtable_config;
    if (!userConfig || userConfig.base_id !== baseId) {
      return Response.json({ error: 'Base ID does not match your saved Airtable configuration. Update your settings first.' }, { status: 403 });
    }

    // Fetch the project
    const project = await base44.entities.ResearchProject.get(projectId);
    if (!project) {
      return Response.json({ error: 'Project not found' }, { status: 404 });
    }

    const syncDate = new Date().toISOString().split('T')[0];
    const results = { synced: {}, errors: [], warnings: [] };

    // 1. Sync Research Project
    if (tables.researchProjects) {
      try {
        const record = {
          "Name": project.title || '',
          "Industry": project.industry || 'General',
          "Description": project.description || '',
          "Status": (project.status || 'draft').charAt(0).toUpperCase() + (project.status || 'draft').slice(1),
          "Target Demographics": project.research_parameters?.target_demographics || '',
          "Geographic Focus": project.research_parameters?.geographic_focus || '',
          "Keywords": (project.research_parameters?.keywords || []).join(', '),
          "Competitor Apps": (project.research_parameters?.competitor_apps || []).join(', '),
          "Source": "Idea Spark",
          "Synced Date": syncDate
        };
        const ids = await createRecords(apiKey, baseId, tables.researchProjects, [record], { typecast: false, warnings: results.warnings });
        results.synced.researchProjects = { count: ids.length, ids };
      } catch (e) {
        results.errors.push({ table: 'Research Projects', error: e.message });
      }
    }

    // 2. Sync Pain Points
    if (tables.painPoints && project.pain_points?.length > 0) {
      try {
        const records = project.pain_points.map(pp => ({
          "Issue": pp.issue || '',
          "Severity": (pp.severity || 'medium').charAt(0).toUpperCase() + (pp.severity || 'medium').slice(1),
          "Frequency": pp.frequency || 0,
          "Source Examples": (pp.source_examples || []).join('\n'),
          "Synced Date": syncDate
        }));
        const ids = await createRecords(apiKey, baseId, tables.painPoints, records);
        results.synced.painPoints = { count: ids.length, ids };
      } catch (e) {
        results.errors.push({ table: 'Pain Points', error: e.message });
      }
    }

    // 3. Sync App Concepts
    if (tables.appConcepts && project.generated_concepts?.length > 0) {
      try {
        const records = project.generated_concepts.map(c => ({
          "Concept Name": c.concept_name || '',
          "Core Solution": c.core_solution || '',
          "Key Features": (c.key_features || []).join(', '),
          "Competitive Advantage": c.competitive_advantage || '',
          "Development Complexity": (c.development_complexity || 'medium').charAt(0).toUpperCase() + (c.development_complexity || 'medium').slice(1),
          "Market Potential": (c.market_potential || 'moderate').charAt(0).toUpperCase() + (c.market_potential || 'moderate').slice(1),
          "Target Pain Points": (c.target_pain_points || []).join(', '),
          "Synced Date": syncDate
        }));
        const ids = await createRecords(apiKey, baseId, tables.appConcepts, records);
        results.synced.appConcepts = { count: ids.length, ids };
      } catch (e) {
        results.errors.push({ table: 'App Concepts', error: e.message });
      }
    }

    // 4. Sync User Personas
    if (tables.userPersonas && project.generated_personas?.length > 0) {
      try {
        const records = project.generated_personas.map(p => ({
          "Name": p.name || '',
          "Age": p.age || 0,
          "Location": p.location || '',
          "Occupation": p.occupation || '',
          "Background": p.background || '',
          "Goals": (p.goals || []).join('\n'),
          "Frustrations": (p.frustrations || []).join('\n'),
          "Tech Savviness": (p.tech_savviness || 'medium').charAt(0).toUpperCase() + (p.tech_savviness || 'medium').slice(1),
          "Devices": (p.devices || []).join(', '),
          "Quote": p.quote || '',
          "Synced Date": syncDate
        }));
        const ids = await createRecords(apiKey, baseId, tables.userPersonas, records);
        results.synced.userPersonas = { count: ids.length, ids };
      } catch (e) {
        results.errors.push({ table: 'User Personas', error: e.message });
      }
    }

    // 5. Sync Competitor Insights
    // Competitor insights are an embedded array on the project, not a table:
    // flatten them into one row per competitor, tagged with the parent project.
    const competitorsRead = project.competitor_insights?.length || 0;
    if (tables.competitorInsights && competitorsRead > 0) {
      try {
        const records = project.competitor_insights.map(ci => ({
          "App Name": ci.app_name || '',
          "Project ID": project.id,
          "Project Title": project.title || '',
          "Successful Features": (ci.successful_features || []).join('\n'),
          "User Praise": (ci.user_praise || []).join('\n'),
          "Improvement Opportunities": (ci.improvement_opportunities || []).join('\n'),
          "Synced Date": syncDate
        }));
        const ids = await createRecords(apiKey, baseId, tables.competitorInsights, records);
        results.synced.competitorInsights = {
          project: project.title || '',
          read: competitorsRead,
          count: ids.length,
          ids
        };
      } catch (e) {
        results.errors.push({
          table: 'Competitor Insights',
          project: project.title || '',
          read: competitorsRead,
          written: 0,
          error: e.message
        });
      }
    } else if (tables.competitorInsights) {
      results.synced.competitorInsights = { project: project.title || '', read: 0, count: 0, ids: [] };
    }

    // 6. Sync Prompts
    if (tables.prompts && project.generated_concepts?.length > 0) {
      try {
        const records = project.generated_concepts.map(c => {
          const conceptName = c.concept_name || 'App Concept';
          const coreSolution = c.core_solution || '';
          const competitiveAdvantage = c.competitive_advantage || '';
          const painPoints = c.target_pain_points || [];
          const keyFeatures = c.key_features || [];
          const complexity = c.development_complexity || 'medium';
          const potential = c.market_potential || 'moderate';
          const industryName = project.industry || 'general';

          const blueprint = [
            `Concept: ${conceptName}`,
            `Industry: ${industryName}`,
            `Core Solution: ${coreSolution}`,
            `Competitive Advantage: ${competitiveAdvantage}`,
            `Development Complexity: ${complexity}`,
            `Market Potential: ${potential}`,
            '',
            'TARGET PAIN POINTS:',
            ...painPoints.map((p, i) => `${i + 1}. ${p}`),
            '',
            'KEY FEATURES:',
            ...keyFeatures.map((f, i) => `${i + 1}. ${f}`)
          ].join('\n');

          const architectPrompt = [
            `# MASTER PROMPT ARCHITECT - ${conceptName}`,
            `## Industry: ${industryName}`,
            '',
            '## VALIDATED PAIN POINTS TO SOLVE',
            ...painPoints.map((p, i) => `${i + 1}. ${p}`),
            '',
            `## CORE SOLUTION MANDATE`,
            coreSolution,
            '',
            `## COMPETITIVE ADVANTAGE REQUIREMENTS`,
            competitiveAdvantage,
            '',
            '## FEATURE PRIORITIZATION',
            ...keyFeatures.map((f, i) => `${i + 1}. ${f}`),
            '',
            `Development Complexity: ${complexity}`,
            `Market Potential: ${potential}`
          ].join('\n');

          const builderPrompt = [
            `# MASTER APP BUILDER - ${conceptName}`,
            `## Industry: ${industryName}`,
            '',
            '## PAIN POINTS TO ELIMINATE:',
            ...painPoints.map((p, i) => `${i + 1}: ${p}`),
            '',
            '## CORE FEATURES TO BUILD:',
            ...keyFeatures.map((f, i) => `${i + 1}. ${f}`),
            '',
            `## COMPETITIVE EDGE: ${competitiveAdvantage}`,
            '',
            `Complexity: ${complexity} | Market: ${potential}`
          ].join('\n');

          return {
            "Research Project": project.title || '',
            "Blueprint": blueprint,
            "Architect Prompt": architectPrompt,
            "Builder Prompts": builderPrompt,
            "Synced Date": syncDate
          };
        });
        const ids = await createRecords(apiKey, baseId, tables.prompts, records);
        results.synced.prompts = { count: ids.length, ids };
      } catch (e) {
        results.errors.push({ table: 'Prompts', error: e.message });
      }
    }

    const totalSynced = Object.values(results.synced).reduce((sum, t) => sum + t.count, 0);

    return Response.json({
      success: results.errors.length === 0,
      totalRecordsSynced: totalSynced,
      ...results
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});