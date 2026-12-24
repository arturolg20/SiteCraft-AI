# SiteCraft AI

A full-stack prototype that turns a business brief into a website preview and a downloadable ZIP. Users can start from scratch, follow a template or adapt one with their own instructions.

**React · Tailwind CSS · Node.js · Express · n8n · Ollama · Google Stitch**

[How generation works](#how-generation-works) · [n8n workflows](#n8n-workflows) · [Interface tour](#interface-tour) · [Run locally](#try-the-interface) · [Roadmap](#roadmap)

![Olive & Ember restaurant homepage in the SiteCraft desktop preview](docs/screenshots/olive-ember.webp)

**Olive & Ember · Málaga, Spain.** This project started from scratch. The preview pairs a charcoal grill photograph with two actions that matter to a restaurant visitor, “Reserve a table” and “View menu”.

*The interface uses the working name AIGenius. The screenshots show the local prototype. Publishing is simulated.*

## How generation works

The React wizard collects the business profile, visual preferences, page structure and writing instructions. The browser sends that brief to n8n. Ollama prepares a prompt, and the Express service combines it with the selected template context before calling Google Stitch.

```mermaid
flowchart TD
    A[React wizard] -->|Business brief| B[n8n workflow]
    B -->|Instructions| C[Ollama]
    C -->|Design prompt| B
    B -->|POST /generate-preview| D[Express service]
    D -->|Generation request| E[Google Stitch]
    E -->|HTML and screenshot| D
    D -->|Preview URLs| B
    B -->|Webhook response| A
    A -->|POST /generate-project| D
    D -->|ZIP download link| A
```

Generation and export are separate requests. The server packages the saved preview on demand, so downloading the same design again does not require another model call.

| Explore the code | What to look for |
| --- | --- |
| [API client](frontend/sitecraft/src/services/api.js) | How the form becomes a webhook payload and when simulated responses are used |
| [Generation workflow](n8n/workflows/Proyecto_init_generate.json) | How n8n passes model output to Express |
| [Express service](stitch-service/server.js) | Prompt assembly, preview files, ZIP creation and export history |
| [Regeneration workflow](n8n/workflows/Proyecto_init_regenerate.json) | How a revision request moves through the workflow |

## n8n workflows

| Workflow | Role | Current status |
| --- | --- | --- |
| [Generate](n8n/workflows/Proyecto_init_generate.json) | Turn the brief into a prompt, call Express and return the preview URLs. | PostgreSQL writes are disabled. |
| [Regenerate](n8n/workflows/Proyecto_init_regenerate.json) | Send revised requirements through a separate webhook to the same preview endpoint. | End-to-end testing is pending. |
| [Publish](n8n/workflows/Proyecto_init_publish.json) | Acknowledge a publish request. | The HTTP node is disabled. No site goes live. |

<details>
<summary>Inspect the three workflows in the n8n editor</summary>

**Generation**

![Generation workflow with Ollama, JavaScript, an HTTP request to Express and a disabled PostgreSQL node](docs/screenshots/generate.webp)

**Regeneration**

![Revision workflow from webhook through model and JavaScript nodes to the preview service](docs/screenshots/regenerate.webp)

**Publishing prototype**

![Publish webhook returning a response with the deployment request disabled](docs/screenshots/publish.webp)

</details>

## Interface tour

![Template gallery with a blank project and designs for restaurants, real estate and creative businesses](docs/screenshots/gallery.webp)

**Template mode.** Heritage Kitchen is a separate sample that users can inspect before selecting a starting design.

<details>
<summary>View the restaurant template and three creation modes</summary>

![Heritage Kitchen restaurant template with a reservation button](docs/screenshots/restaurant.webp)

![The first wizard step offers Template, Customize and Scratch](docs/screenshots/modes.webp)

</details>

<details>
<summary>View visual preferences and final instructions</summary>

![Wizard controls for color, typography and brand tone](docs/screenshots/style.webp)

![Final step with instructions, language and SEO keywords](docs/screenshots/instructions.webp)

</details>

**Project dashboard.** The browser stores project records locally. Expand a row to inspect the brief, or filter projects by status. A published label reflects a simulated response.

![Dashboard with the Olive and Ember restaurant brief expanded](docs/screenshots/dashboard.webp)

## Roadmap

- [x] Collect a website brief in a five-step wizard.
- [x] Connect the generation workflow to Stitch and package previews as ZIP files.
- [x] Record export history on the server.
- [ ] Display export history in the dashboard.
- [ ] Validate regeneration end to end and preserve earlier versions.
- [ ] Connect PostgreSQL for persistent project storage.
- [ ] Connect the visual editor to generation and implement live deployment.

## Try the interface

Use Node.js 22 and npm. From the repository root, run

```sh
cd frontend/sitecraft
npm ci
npm run dev
```

Open the local URL printed by Vite. With the three webhook settings empty, the interface simulates generation, regeneration and publishing. The example URLs are placeholders. Real previews and ZIP exports require a connected backend and a generated project. Some gallery images load from external URLs.

## Connect the local services

1. In `stitch-service`, copy `.env.example` to `.env` and set `STITCH_API_KEY`. Run `npm ci` and `npm start` there. Check `http://localhost:3001/health`.
2. Import the JSON files from `n8n/workflows` into n8n. They are inactive by default. Configure the Ollama connection on the active model nodes and make `qwen2.5:7b` available. The PostgreSQL node is disabled and has no table configured.
3. Check that n8n can reach `http://host.docker.internal:3001/generate-preview`. If n8n runs directly on the same host, use `localhost` in the HTTP nodes instead.
4. Activate the generation and regeneration workflows. Copy `frontend/sitecraft/.env.example` to `.env.local` in that directory. Set `VITE_GENERATE_WEBHOOK_URL` and `VITE_REGENERATE_WEBHOOK_URL` to the corresponding local production webhook URLs. Restart Vite. Browser settings are public. Keep API keys on the server.
5. Leave `VITE_PUBLISH_WEBHOOK_URL` empty unless testing the placeholder workflow. It acknowledges a request without deploying a website.

## Project map

| Path | Purpose |
| --- | --- |
| frontend/sitecraft/src | React interface, project state and API client |
| frontend/sitecraft/templates_sources | Template prompts used by the server |
| frontend/sitecraft/public | Template screenshots and sample restaurant preview |
| stitch-service/server.js | Preview generation, ZIP packaging and local export history |
| n8n/workflows | Generation, regeneration and publication prototype |

## Development limits

Run only in a trusted development environment. The service has no access controls and serves generated content and exports as static files. Generated projects can include prompts and metadata. Review exports before sharing them. Live generation can consume API quota.
