// Empty URLs enable simulated responses. These values are visible in the browser.
const GENERATE_WEBHOOK_URL = import.meta.env.VITE_GENERATE_WEBHOOK_URL || ''
const REGENERATE_WEBHOOK_URL = import.meta.env.VITE_REGENERATE_WEBHOOK_URL || ''
const PUBLISH_WEBHOOK_URL = import.meta.env.VITE_PUBLISH_WEBHOOK_URL || ''

// ─── Mock Helpers ────────────────────────────────────────────────────────────
const delay = (ms) => new Promise((res) => setTimeout(res, ms))

const mockGenerateResponse = (payload) => ({
  success: true,
  project_id: payload.project_id,
  status: 'generated',
  preview_url: `https://preview.example.invalid/${payload.project_id}`,
  message: 'Website generated successfully (mock)',
  generated_at: new Date().toISOString(),
})

const mockRegenerateResponse = (payload) => ({
  success: true,
  project_id: payload.project_id,
  status: 'generated',
  preview_url: `https://preview.example.invalid/${payload.project_id}?v=${Date.now()}`,
  message: 'Website regenerated successfully (mock)',
  generated_at: new Date().toISOString(),
})

const mockPublishResponse = (payload) => ({
  success: true,
  project_id: payload.project_id,
  status: 'published',
  published_url: `https://${payload.formData?.businessName?.toLowerCase().replace(/\s+/g, '-') || 'my-site'}.example.invalid`,
  message: 'Website published successfully (mock)',
  published_at: new Date().toISOString(),
})

// ─── Core Fetch Helper ───────────────────────────────────────────────────────
async function postWebhook(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const text = await response.text()

  if (!response.ok) {
    throw new Error(`Webhook error ${response.status}: ${text}`)
  }

  if (!text) {
    throw new Error('Webhook returned empty response')
  }

  try {
    const parsed = JSON.parse(text)

    // n8n sometimes returns [ { ... } ]
    if (Array.isArray(parsed)) {
      return parsed[0]
    }

    return parsed
  } catch {
    throw new Error(`Webhook returned invalid JSON: ${text}`)
  }
}

// ─── Build Structured JSON Payload ───────────────────────────────────────────
export function buildPayload(project) {
  const { formData, template_id, templateName, id } = project
  return {
    project_id: id,
    template: {
      template_id,
      name: templateName,
    },
    business: {
      name: formData.businessName || '',
      industry: formData.industry || '',
      location: formData.location || '',
      target_audience: formData.targetAudience || '',
      description: formData.description || '',
    },
    visual: {
      primary_color: formData.primaryColor || '#7C3AED',
      typography: formData.typography || 'Inter',
      brand_tone: formData.brandTone || 'Professional',
    },
    content: {
      pages: formData.pages || ['Home'],
      cta_text: formData.ctaText || 'Get Started',
      contact_email: formData.contactEmail || '',
    },
    ai_instructions: {
      custom_instructions: formData.aiInstructions || '',
      language: formData.language || 'English (US)',
      seo_keywords: formData.seoKeywords || '',
    },
    generation_mode: formData.projectType || 'template',

    meta: {
    project_type: formData.projectType || 'template',
    submitted_at: new Date().toISOString(),
    },
  }
}

// ─── Build Regeneration Payload ──────────────────────────────────────────────
export function buildRegeneratePayload(
  project,
  regenerationData
) {
  const basePayload = buildPayload(project)

  const requestedState =
    regenerationData?.requested_state || {}

  const templateId =
    project.template_id ||
    project.templateId ||
    project.generationResult?.template_id ||
    basePayload.template.template_id ||
    null

  const generationMode =
    project.generationResult?.generation_mode ||
    project.generation_mode ||
    project.generationMode ||
    project.formData?.projectType ||
    'template'

  return {
    project_id: project.id,

    project_slug:
      project.project_slug ||
      project.generationResult?.project_slug ||
      null,

    action: 'regenerate',
    review_action: 'regenerate',

    regeneration_type:
      regenerationData?.regeneration_type ||
      'combined',

    change_source:
      regenerationData?.change_source ||
      'regenerate_modal',

    generation_mode: generationMode,

    template: {
      template_id: templateId,
      name:
        project.templateName ||
        project.generationResult?.template_name ||
        '',
    },

    // Información empresarial que debe conservarse
    business: {
      ...basePayload.business,
    },

    // Estado final solicitado por el usuario
    visual: {
      primary_color:
        requestedState.primary_color ??
        basePayload.visual.primary_color,

      typography:
        requestedState.typography ??
        basePayload.visual.typography,

      brand_tone:
        requestedState.brand_tone ??
        basePayload.visual.brand_tone,
    },

    content: {
      pages:
        requestedState.pages ??
        basePayload.content.pages,

      cta_text:
        requestedState.cta_text ??
        basePayload.content.cta_text,

      contact_email:
        requestedState.contact_email ??
        basePayload.content.contact_email,
    },

    ai_instructions: {
      custom_instructions:
        requestedState.ai_instructions ??
        basePayload.ai_instructions.custom_instructions,

      language:
        requestedState.language ??
        basePayload.ai_instructions.language,

      seo_keywords:
        requestedState.seo_keywords ??
        basePayload.ai_instructions.seo_keywords,
    },

    // Comparación generada por RegenerateModal
    current_state:
      regenerationData?.current_state || {},

    requested_state:
      regenerationData?.requested_state || {},

    changes:
      regenerationData?.changes || {},

    preserve:
      regenerationData?.preserve || [
        'business_identity',
        'business_facts',
        'template_reference',
        'unmodified_fields',
      ],

    // Referencia a la versión que se está modificando
    previous_generation: {
      preview_url:
        project.localScreenshotUrl ||
        project.previewUrl ||
        project.generationResult?.local_screenshot_url ||
        project.generationResult?.preview_url ||
        null,

      html_url:
        project.localHtmlUrl ||
        project.htmlUrl ||
        project.generationResult?.local_html_url ||
        project.generationResult?.html_url ||
        null,

      stitch_project_id:
        project.generationResult?.stitch_project_id ||
        null,

      screen_id:
        project.generationResult?.screen_id ||
        null,

      generated_prompt:
        project.generatedPrompt ||
        project.generationResult?.prompt ||
        null,
    },

    meta: {
      project_type: generationMode,
      submitted_at: new Date().toISOString(),
      is_regeneration: true,
    },
  }
}

// ─── Public API Methods ───────────────────────────────────────────────────────
export const apiService = {
  async generateSite(project, onProgress) {
    const payload = buildPayload(project)

    if (!GENERATE_WEBHOOK_URL) {
      // Mock: simulate 5-step progress
      const steps = [
        'Sending data to AI',
        'Generating design',
        'Creating content',
        'Building pages',
        'Preparing preview',
      ]
      for (let i = 0; i < steps.length; i++) {
        await delay(1800)
        if (onProgress) onProgress({ step: i, label: steps[i], percent: Math.round(((i + 1) / steps.length) * 100) })
      }
      await delay(600)
      return mockGenerateResponse(payload)
    }

    const result = await postWebhook(GENERATE_WEBHOOK_URL, payload);


    return result;
    },
    //return postWebhook(GENERATE_WEBHOOK_URL, payload)
    //},


  async regenerateSite(project, regenerationData) {
    if (!project) {
      throw new Error('Project is required for regeneration')
    }

    if (!regenerationData) {
      throw new Error('Regeneration data is required')
    }

    const payload = buildRegeneratePayload(
      project,
      regenerationData
    )



    if (!REGENERATE_WEBHOOK_URL) {
      await delay(3000)

      return mockRegenerateResponse(payload)
    }

    const result = await postWebhook(
      REGENERATE_WEBHOOK_URL,
      payload
    )


    return result
  },

async downloadProject(project) {
  const projectSlug =
    project.project_slug ||
    project.generationResult?.project_slug

  if (!projectSlug) {
    throw new Error('Project slug is missing')
  }

  const response = await fetch(
    'http://localhost:3001/generate-project',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        project_slug: projectSlug,
        framework: 'react',
      }),
    }
  )

  const text = await response.text()

    if (!response.ok) {
      throw new Error(
        `Project download error ${response.status}: ${text}`
      )
    }

    if (!text) {
      throw new Error('Project download returned an empty response')
    }

    try {
      return JSON.parse(text)
    } catch {
      throw new Error(
        `Project download returned invalid JSON: ${text}`
      )
    }
  },

  async publishSite(project) {
    const payload = buildPayload(project)
    if (!PUBLISH_WEBHOOK_URL) {
      await delay(2000)
      return mockPublishResponse(payload)
    }
    return postWebhook(PUBLISH_WEBHOOK_URL, payload)
  },
}
