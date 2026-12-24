const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { ZipArchive } = require("archiver");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const PORT = 3001;

function safeSlug(value = "generated-site") {
    return value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function readTemplatePrompt(templateId) {
    const promptPath = path.join(
        __dirname,
        "..",
        "frontend",
        "sitecraft",
        "templates_sources",
        templateId,
        "prompt.txt"
    );

    if (!fs.existsSync(promptPath)) {
        return "";
    }

    return fs.readFileSync(promptPath, "utf8");
}

function getPreviewImages(templateId) {
    const publicTemplatePath = path.join(
        __dirname,
        "..",
        "frontend",
        "sitecraft",
        "public",
        "templates",
        templateId
    );

    if (!fs.existsSync(publicTemplatePath)) {
        return [];
    }

    const folders = fs
        .readdirSync(publicTemplatePath, { withFileTypes: true })
        .filter((item) => item.isDirectory())
        .map((item) => item.name);

    return folders
        .map((folder) => {
            const imagePath = path.join(publicTemplatePath, folder, "screen.png");

            if (!fs.existsSync(imagePath)) {
                return null;
            }

            return {
                name: folder,
                image: `/templates/${templateId}/${folder}/screen.png`,
            };
        })
        .filter(Boolean);
}

function parseSections(value) {
    if (Array.isArray(value)) {
        return value.filter(Boolean);
    }

    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);

            if (Array.isArray(parsed)) {
                return parsed.filter(Boolean);
            }
        } catch {
            return value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean);
        }
    }

    return ["Home"];
}

function buildFinalPrompt({ templatePrompt, prompt, formData, mode }) {
    const businessName =
        formData?.business_name ||
        formData?.business?.name ||
        "the business";

    const sector =
        formData?.sector ||
        formData?.industry ||
        "business";

    const location =
        formData?.location ||
        "";

    const targetAudience =
        formData?.target_audience ||
        "the intended customers";

    const description =
        formData?.description ||
        "";

    const primaryColor =
        formData?.colors ||
        formData?.primary_color ||
        "choose a suitable commercial color palette";

    const typography =
        formData?.typography ||
        "clean, readable modern typography";

    const tone =
        formData?.tone ||
        "professional and approachable";

    const cta =
        formData?.cta ||
        "Get Started";

    const language =
        formData?.language ||
        "English";

    const seoKeywords =
        formData?.seo_keywords ||
        "";

    const selectedPages = parseSections(formData?.sections);

    const navigationItems = selectedPages.join(", ");

    const homepageSections = selectedPages
        .filter((page) => page.toLowerCase() !== "home")
        .map((page) => `${page} preview section`)
        .slice(0, 5);

    const sectionPlan = [
        "Hero section with a strong headline, short supporting text and primary CTA",
        ...homepageSections,
        "Trust or benefits section",
        "Final call-to-action section",
        "Professional footer",
    ];

    return `
Create ONE complete desktop homepage design for Google Stitch.

This homepage will be the visual design reference for a future multi-page website.
Do not generate multiple screens, separate page canvases, a collage, a mood board, or a device mockup.

PROJECT
Business name: ${businessName}
Industry: ${sector}
Location: ${location || "Not specified"}
Target audience: ${targetAudience}
Business description: ${description || "Create suitable commercial content based on the industry."}
Generation mode: ${mode}

BRAND DIRECTION
Primary color: ${primaryColor}
Typography: ${typography}
Brand tone: ${tone}

WEBSITE STRUCTURE
Selected navigation items: ${navigationItems}
Primary call to action: ${cta}
Website language: ${language}
SEO themes: ${seoKeywords || "Use relevant industry terminology naturally."}

DESIGN THIS SINGLE HOMEPAGE WITH:
${sectionPlan.map((section, index) => `${index + 1}. ${section}`).join("\n")}

IMPORTANT PAGE BEHAVIOUR
- The selected pages should appear as navigation links.
- Represent the most important selected pages as concise homepage sections.
- Do not create a separate full design for every selected page.
- The future internal pages must be able to reuse the same header, typography, colors, spacing, cards, buttons and footer.
- Treat this homepage as the master design system for all future internal pages.
- Define a visually consistent pattern for navigation, section spacing, cards, buttons, forms, imagery and footer elements.
- Internal pages should be able to reuse this visual language without redesigning the website from scratch.
- Prioritize the homepage as the main visual reference.

VISUAL REQUIREMENTS
- Produce a polished, commercially usable desktop website UI.
- Use a clear 12-column-style layout with consistent spacing.
- Use full-width sections and a maximum readable content width.
- Ensure text is large, sharp and readable in the screenshot.
- Use realistic website proportions.
- Target a total page height of approximately 1400 to 2200 pixels.
- Keep the homepage concise enough to be understood as one complete design reference.
- Avoid excessively small text.
- Avoid extreme vertical length.
- Avoid large empty areas.
- Avoid decorative presentation boards.
- Avoid black canvas backgrounds around the website.
- Avoid browser frames, laptop frames and phone mockups.
- Avoid showing several website screenshots side by side.
- Make the design responsive in concept, but render the main desktop homepage.
- Maintain strong visual hierarchy and clear CTA buttons.
- Do not invent phone numbers, emails, testimonials, awards or physical addresses.
- Website copy must be written in ${language}.

TEMPLATE REFERENCE
${templatePrompt || "No external template reference is available. Create an original, coherent commercial design."}

ADDITIONAL CREATIVE BRIEF
${prompt}

OUTPUT GOAL
Return one clear, complete and visually consistent homepage that can be used by a coding agent as the master design system for generating the rest of the website.
`.trim();
}

async function downloadFile(url, destination) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to download file: ${response.status} ${response.statusText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    fs.writeFileSync(destination, buffer);
}

function wait(milliseconds) {
    return new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}

function normalizeDownloadUrl(value) {
    if (typeof value === "string" && value.trim()) {
        return value;
    }

    if (
        value &&
        typeof value === "object" &&
        typeof value.downloadUrl === "string"
    ) {
        return value.downloadUrl;
    }

    return null;
}

async function getHtmlUrlWithRetry({
    stitchProject,
    initialScreen,
    screenId,
    attempts = 6,
    delayMs = 3000,
}) {
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
        try {
            let currentScreen = initialScreen;

            /*
             * A partir del segundo intento volvemos a consultar
             * las pantallas del proyecto para obtener datos frescos.
             */
            if (attempt > 1) {
                const screens = await stitchProject.screens();

                currentScreen =
                    screens.find(
                        (item) =>
                            item.id === screenId ||
                            item.screenId === screenId
                    ) || initialScreen;
            }

            if (typeof currentScreen?.getHtml === "function") {
                const result = await currentScreen.getHtml();
                const url = normalizeDownloadUrl(result);

                if (url) {
                    console.log(
                        `HTML obtained on attempt ${attempt}`
                    );

                    return url;
                }
            }
        } catch (error) {
            console.warn(
                `HTML attempt ${attempt} failed:`,
                error.message
            );
        }

        if (attempt < attempts) {
            console.log(
                `HTML not ready. Retrying in ${delayMs}ms...`
            );

            await wait(delayMs);
        }
    }

    return null;
}

async function saveGeneration({
    slug,
    imageUrl,
    htmlUrl,
    metadata,
    prompt,
    finalPrompt
}) {
    const outputFolder = path.join(__dirname, "generated", slug);

    fs.mkdirSync(outputFolder, {
        recursive: true
    });

    if (imageUrl) {
        console.log("Downloading screenshot...");
        await downloadFile(
            imageUrl,
            path.join(outputFolder, "screenshot.png")
        );
    }

    if (htmlUrl) {
        console.log("Downloading HTML...");
        await downloadFile(
            htmlUrl,
            path.join(outputFolder, "stitch.html")
        );
    }

    fs.writeFileSync(
        path.join(outputFolder, "prompt.txt"),
        prompt || ""
    );

    fs.writeFileSync(
        path.join(outputFolder, "final_prompt.txt"),
        finalPrompt || ""
    );

    fs.writeFileSync(
        path.join(outputFolder, "metadata.json"),
        JSON.stringify(metadata, null, 2)
    );

    return outputFolder;
}

function ensureDirectory(directoryPath) {
    fs.mkdirSync(directoryPath, {
        recursive: true,
    });
}

const EXPORT_HISTORY_PATH = path.join(
    __dirname,
    "data",
    "exports.json"
);

function createExportId() {
    return new Date()
        .toISOString()
        .replace(/[:.]/g, "-");
}

function readExportHistory() {
    if (!fs.existsSync(EXPORT_HISTORY_PATH)) {
        return [];
    }

    try {
        const history = JSON.parse(
            fs.readFileSync(EXPORT_HISTORY_PATH, "utf8")
        );

        return Array.isArray(history) ? history : [];
    } catch (error) {
        console.warn(
            "Could not read export history:",
            error.message
        );

        return [];
    }
}

function saveExportHistory(history) {
    ensureDirectory(path.dirname(EXPORT_HISTORY_PATH));

    const temporaryPath = `${EXPORT_HISTORY_PATH}.tmp`;

    fs.writeFileSync(
        temporaryPath,
        JSON.stringify(history, null, 2),
        "utf8"
    );

    fs.renameSync(
        temporaryPath,
        EXPORT_HISTORY_PATH
    );
}

function addExportToHistory(exportRecord) {
    const history = readExportHistory();

    history.unshift(exportRecord);

    saveExportHistory(history);

    return exportRecord;
}

function copyFileIfExists(source, destination) {
    if (!fs.existsSync(source)) {
        return false;
    }

    ensureDirectory(path.dirname(destination));
    fs.copyFileSync(source, destination);

    return true;
}

function writeTextFile(destination, content) {
    ensureDirectory(path.dirname(destination));
    fs.writeFileSync(destination, content, "utf8");
}

function createZip(sourceFolder, destinationZip) {
    return new Promise((resolve, reject) => {
        ensureDirectory(path.dirname(destinationZip));

        const output = fs.createWriteStream(destinationZip);

        const archive = new ZipArchive({
            zlib: {
                level: 9,
            },
        });

        output.on("close", () => {
            resolve({
                bytes: archive.pointer(),
                zipPath: destinationZip,
            });
        });

        output.on("error", reject);

        archive.on("warning", (error) => {
            if (error.code === "ENOENT") {
                console.warn("ZIP warning:", error.message);
                return;
            }

            reject(error);
        });

        archive.on("error", reject);

        archive.pipe(output);

        archive.directory(sourceFolder, false);

        archive.finalize();
    });
}

function createReactStarter({
    projectFolder,
    projectSlug,
    metadata,
}) {
    const srcFolder = path.join(projectFolder, "src");
    const publicFolder = path.join(projectFolder, "public");
    const referenceFolder = path.join(projectFolder, "reference");

    ensureDirectory(srcFolder);
    ensureDirectory(publicFolder);
    ensureDirectory(referenceFolder);

    const packageJson = {
        name: `${projectSlug}-website`,
        private: true,
        version: "1.0.0",
        type: "module",
        scripts: {
            dev: "vite",
            build: "vite build",
            preview: "vite preview",
        },
        dependencies: {
            react: "^18.3.1",
            "react-dom": "^18.3.1",
        },
        devDependencies: {
            "@vitejs/plugin-react": "^4.3.1",
            vite: "^5.4.8",
        },
    };

    writeTextFile(
        path.join(projectFolder, "vite.config.js"),
        `import { defineConfig } from "vite";
    import react from "@vitejs/plugin-react";

    export default defineConfig({
        plugins: [react()],
    });
    `
    );

    writeTextFile(
        path.join(projectFolder, "package.json"),
        JSON.stringify(packageJson, null, 2)
    );

    writeTextFile(
        path.join(projectFolder, "index.html"),
        `<!doctype html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    />
    <title>${metadata?.business_name || projectSlug}</title>
</head>
<body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
</body>
</html>
`
    );

    writeTextFile(
        path.join(srcFolder, "main.jsx"),
        `import React from "react";
    import ReactDOM from "react-dom/client";
    import App from "./App";
    import "./styles.css";

    ReactDOM.createRoot(document.getElementById("root")).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
`
    );

    writeTextFile(
        path.join(srcFolder, "App.jsx"),
        `import React from "react";

    export default function App() {
        return (
            <main className="app">
                <iframe
                    src="/stitch.html"
                    title="Generated website"
                    className="website-frame"
                />
            </main>
        );
    }
    `
    );

    writeTextFile(
        path.join(srcFolder, "styles.css"),
        `* {
        box-sizing: border-box;
    }

    html,
    body,
    #root {
        width: 100%;
        height: 100%;
        margin: 0;
    }

    body {
        font-family: Inter, Arial, sans-serif;
        background: #ffffff;
        overflow: hidden;
    }

    .app {
        width: 100%;
        height: 100vh;
    }

    .website-frame {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
        background: #ffffff;
    }
    `
    );

    writeTextFile(
        path.join(projectFolder, "README.md"),
        `# ${metadata?.business_name || projectSlug}

Proyecto inicial generado por AIGenius a partir de Google Stitch.

## Ejecutar

\`\`\`bash
npm install
npm run dev
\`\`\`

## Contenido

- \`public/stitch.html\`: diseño interactivo generado por Stitch.
- \`reference/screenshot.png\`: captura visual de referencia.
- \`reference/metadata.json\`: datos originales de generación.
- \`reference/prompt.txt\`: prompt inicial.
- \`reference/final_prompt.txt\`: instrucciones completas enviadas a Stitch.

## Estado

Esta exportación es la versión MVP. El diseño de Stitch se muestra dentro de React mediante un iframe. La siguiente versión convertirá el diseño en componentes React, rutas y estilos editables.
`
    );

    return {
        publicFolder,
        referenceFolder,
    };
}

app.use("/generated", express.static(path.join(__dirname, "generated")));
app.use("/exports", express.static(path.join(__dirname, "exports")));

app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

app.get("/health", (req, res) => {
    res.json({
        success: true,
        service: "stitch-service",
        stitch_api_key_loaded: Boolean(process.env.STITCH_API_KEY),
        timestamp: new Date().toISOString(),
    });
});

app.post("/generate-preview", async (req, res) => {
    try {
        const { template_id, form_data, prompt, generation_mode, action, preview_title, session_id } = req.body;

        console.log("Session:", session_id);
        console.log("Business:", form_data?.business_name);

        if (!process.env.STITCH_API_KEY) {
            return res.status(500).json({
                success: false,
                status: "error",
                message: "STITCH_API_KEY is not configured in .env",
            });
        }

        if (!prompt) {
            return res.status(400).json({
                success: false,
                status: "error",
                message: "Missing required field: prompt",
            });
        }

        const mode = generation_mode || "template";
        const isRegenerate = action === "regenerate";

        const businessName =
            form_data?.business_name ||
            form_data?.business?.name ||
            "generated-site";

        const projectSlug = safeSlug(businessName);

        let templatePrompt = "";
        let previewImages = [];

        if (
            (mode === "template" || mode === "customize") &&
            template_id
        ) {
            templatePrompt = readTemplatePrompt(template_id);

            if (mode === "template") {
                previewImages = getPreviewImages(template_id);
            }
        }

        const finalPrompt = buildFinalPrompt({
            templatePrompt,
            prompt,
            formData: form_data,
            mode,
        });

        const { stitch } = await import("@google/stitch-sdk");

        const stitchTitleBase =
            safeSlug(businessName) ||
            "generated-site";

        const stitchProjectTitle =
            `${stitchTitleBase}-${Date.now()}`.slice(0, 80);

        console.log(
            "Creating Stitch project with title:",
            stitchProjectTitle
        );

        const project = await stitch.callTool(
            "create_project",
            {
                title: stitchProjectTitle,
            }
        );

        console.log("Stitch project created:", project.name);
        console.log("Generating Stitch screen...");

        const stitchProject = stitch.project(project.name);

        const screen = await stitchProject.generate(
            finalPrompt,
            "DESKTOP"
        );

        const previewUrl = screen?.data?.screenshot?.downloadUrl;
        const screenId = screen?.screenId || screen?.data?.id;
        const stitchProjectId = screen?.projectId || project?.name;

        let htmlUrl = null;
        let imageUrl = null;
        let htmlCode = screen?.data?.htmlCode || null;

        try {
            if (typeof screen.getImage === "function") {
                imageUrl = normalizeDownloadUrl(
                    await screen.getImage()
                );
            }

            htmlUrl = await getHtmlUrlWithRetry({
                stitchProject,
                initialScreen: screen,
                screenId,
                attempts: 6,
                delayMs: 3000,
            });
        } catch (assetError) {
            console.error(
                "Error getting Stitch assets:",
                assetError.message
            );
        }

        if (!previewUrl) {
            return res.status(500).json({
                success: false,
                status: "error",
                message: "Stitch generated a screen but no screenshot URL was returned",
                stitch_project_id: stitchProjectId,
                screen_id: screenId,
                raw_screen_keys: screen ? Object.keys(screen) : [],
            });
        }

        const localOutputFolder = path.join(__dirname, "generated", projectSlug);

        const htmlDownloadUrl =
            htmlUrl ||
            normalizeDownloadUrl(htmlCode);

        await saveGeneration({
            slug: projectSlug,
            imageUrl: imageUrl || previewUrl,
            htmlUrl: htmlDownloadUrl,
            prompt,
            finalPrompt,
            metadata: {
                business_name: businessName,
                project_slug: projectSlug,
                template_id,
                generation_mode: mode,
                stitch_project_id: stitchProjectId,
                stitch_project_name: project?.name,
                screen_id: screenId,
                screen_name: screen?.data?.name,
                screen_status: screen?.data?.screenMetadata?.status,
                preview_url: previewUrl,
                html_url: htmlUrl || htmlCode?.downloadUrl,
                image_url: imageUrl || previewUrl,
                html_code_file: htmlCode,
                form_data,
                generated_at: new Date().toISOString()
            }
        });

        res.json({
            success: true,
            status: isRegenerate ? "regenerated" : "generated",
            generation_mode: mode,

            message: isRegenerate
                ? "Preview regenerated successfully with Stitch"
                : "Preview generated successfully with Stitch",

            preview_url: previewUrl,
            local_screenshot_url: `http://localhost:${PORT}/generated/${projectSlug}/screenshot.png`,
            local_html_url: htmlDownloadUrl ? `http://localhost:${PORT}/generated/${projectSlug}/stitch.html` : null,
            local_output_folder: localOutputFolder,
            html_url: htmlDownloadUrl,
            image_url: imageUrl || previewUrl,
            html_code: htmlCode,

            preview_images: previewImages,

            stitch_project_id: stitchProjectId,
            stitch_project_name: project?.name,
            screen_id: screenId,
            screen_name: screen?.data?.name,
            screen_status: screen?.data?.screenMetadata?.status,

            template_id,
            prompt,
            final_prompt: finalPrompt,
            template_prompt: templatePrompt,
            form_data,
            session_id,
            project_slug: projectSlug,
            preview_title: preview_title || businessName,
            generated_at: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Stitch generation error:", error);

        res.status(500).json({
            success: false,
            status: "error",
            message: "Error generating preview with Stitch",
            error: error.message,
        });
    }
});

app.post("/generate-project", async (req, res) => {
    // Aquí construiremos el proyecto React y el ZIP
    try {
        const {
            project_slug,
            framework = "react",
        } = req.body;

        if (!project_slug) {
            return res.status(400).json({
                success: false,
                status: "error",
                message: "Missing required field: project_slug",
            });
        }

        if (framework !== "react") {
            return res.status(400).json({
                success: false,
                status: "error",
                message: "Only the React framework is supported in the current MVP",
            });
        }

        const projectSlug = safeSlug(project_slug);

        if (!projectSlug) {
            return res.status(400).json({
                success: false,
                status: "error",
                message: "Invalid project_slug",
            });
        }

        const generatedFolder = path.join(
            __dirname,
            "generated",
            projectSlug
        );

        if (!fs.existsSync(generatedFolder)) {
            return res.status(404).json({
                success: false,
                status: "error",
                message: `Generated project not found: ${projectSlug}`,
            });
        }

        const stitchHtmlPath = path.join(
            generatedFolder,
            "stitch.html"
        );

        const metadataPath = path.join(
            generatedFolder,
            "metadata.json"
        );

        if (!fs.existsSync(stitchHtmlPath)) {
            return res.status(404).json({
                success: false,
                status: "error",
                message: "stitch.html was not found for this project",
            });
        }

        let metadata = {};

        if (fs.existsSync(metadataPath)) {
            try {
                metadata = JSON.parse(
                    fs.readFileSync(metadataPath, "utf8")
                );
            } catch (error) {
                console.warn(
                    "Could not parse metadata.json:",
                    error.message
                );
            }
        }

        const exportId = createExportId();

        const exportsFolder = path.join(
            __dirname,
            "exports",
            projectSlug
        );

        const projectFolderName =
            `${projectSlug}-react-${exportId}`;

        const projectFolder = path.join(
            exportsFolder,
            projectFolderName
        );

        const zipFileName = `${projectFolderName}.zip`;

        const zipPath = path.join(
            exportsFolder,
            zipFileName
        );

        ensureDirectory(projectFolder);

        const {
            publicFolder,
            referenceFolder,
        } = createReactStarter({
            projectFolder,
            projectSlug,
            metadata,
        });

        /*
         * HTML usado por el proyecto React.
         */
        copyFileIfExists(
            stitchHtmlPath,
            path.join(publicFolder, "stitch.html")
        );

        /*
         * Archivos de referencia para Claude, Codex
         * o cualquier futuro generador de código.
         */
        copyFileIfExists(
            path.join(generatedFolder, "screenshot.png"),
            path.join(referenceFolder, "screenshot.png")
        );

        copyFileIfExists(
            path.join(generatedFolder, "metadata.json"),
            path.join(referenceFolder, "metadata.json")
        );

        copyFileIfExists(
            path.join(generatedFolder, "prompt.txt"),
            path.join(referenceFolder, "prompt.txt")
        );

        copyFileIfExists(
            path.join(generatedFolder, "final_prompt.txt"),
            path.join(referenceFolder, "final_prompt.txt")
        );

        console.log(
            `Creating React ZIP for project: ${projectSlug}`
        );

        const zipResult = await createZip(
            projectFolder,
            zipPath
        );

        const downloadUrl =
            `http://localhost:${PORT}/exports/` +
            `${projectSlug}/${zipFileName}`;

        const exportedAt = new Date().toISOString();

        const exportRecord = {
            export_id: exportId,
            project_slug: projectSlug,

            business_name:
                metadata?.business_name || projectSlug,

            framework,

            zip_filename: zipFileName,
            zip_size_bytes: zipResult.bytes,
            download_url: downloadUrl,

            stitch_project_id:
                metadata?.stitch_project_id || null,

            screen_id:
                metadata?.screen_id || null,

            generation_mode:
                metadata?.generation_mode || null,

            template_id:
                metadata?.template_id || null,

            status: "completed",
            exported_at: exportedAt,
        };

        addExportToHistory(exportRecord);

        console.log(
            `ZIP created: ${zipPath} (${zipResult.bytes} bytes)`
        );

        return res.json({
            success: true,
            status: "exported",
            message: "React starter project generated successfully",

            ...exportRecord,
        });
    } catch (error) {
        console.error(
            "Project export error:",
            error
        );

        return res.status(500).json({
            success: false,
            status: "error",
            message: "Error generating project ZIP",
            error: error.message,
        });
    }
});

app.get("/exports-history/:projectSlug", (req, res) => {
    try {
        const projectSlug = safeSlug(
            req.params.projectSlug
        );

        if (!projectSlug) {
            return res.status(400).json({
                success: false,
                status: "error",
                message: "Invalid project slug",
            });
        }

        const exports = readExportHistory()
            .filter(
                (item) =>
                    item.project_slug === projectSlug
            );

        return res.json({
            success: true,
            project_slug: projectSlug,
            total: exports.length,
            exports,
        });
    } catch (error) {
        console.error(
            "Export history error:",
            error
        );

        return res.status(500).json({
            success: false,
            status: "error",
            message: "Error reading export history",
            error: error.message,
        });
    }
});

app.get("/exports-history", (req, res) => {
    try {
        const exports = readExportHistory();

        return res.json({
            success: true,
            total: exports.length,
            exports,
        });
    } catch (error) {
        console.error(
            "Export history error:",
            error
        );

        return res.status(500).json({
            success: false,
            status: "error",
            message: "Error reading export history",
            error: error.message,
        });
    }
});

app.listen(PORT, () => {
    console.log(`stitch-service funcionando en http://localhost:${PORT}`);
    console.log("STITCH_API_KEY cargada:", process.env.STITCH_API_KEY ? "Sí" : "No");
});