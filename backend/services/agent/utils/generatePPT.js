import pptxgen from "pptxgenjs";

/**
 * Generates a .pptx file as a Buffer from pptAgent-style data:
 * {
 *   title, subtitle, description,
 *   theme: { style, primaryColor, secondaryColor, backgroundColor, fontFamily },
 *   slides: [ { slideNumber, type, title, subtitle?, content?, diagramData?, speakerNotes? } ]
 * }
 *
 * Mirrors generatePdf.js: same Promise<Buffer> contract, same "theme color
 * constants + per-section loop + footer on every page" structure, so it can
 * be swapped into the same upload-to-S3 pipeline.
 */
const generatePpt = async (data) => {
    // ---- Theme (falls back to the same defaults used in generatePdf.js) ----
    const theme = data.theme || {};
    const primaryColor = stripHash(theme.primaryColor) || "2563EB";
    const secondaryColor = stripHash(theme.secondaryColor) || "1E293B";
    const backgroundColor = stripHash(theme.backgroundColor) || "FFFFFF";
    const mutedColor = "6B7280";
    const textColor = "374151";
    const fontFace = theme.fontFamily || "Calibri"; // "Aptos" isn't in PowerPoint's default font list on most systems/Linux renderers — Calibri is a safe default; set this to your actual installed font if you need the literal theme value.

    const pres = new pptxgen();
    pres.defineLayout({ name: "WIDE", width: 13.33, height: 7.5 });
    pres.layout = "WIDE";
    pres.author = "AgentX";
    pres.title = data.title || "Generated Presentation";

    const slides = Array.isArray(data.slides) ? data.slides : [];

    slides.forEach((slideData, idx) => {
        const slide = pres.addSlide();
        slide.background = { color: backgroundColor };

        renderSlideByType(slide, slideData, {
            primaryColor,
            secondaryColor,
            textColor,
            mutedColor,
            fontFace
        });

        addFooter(pres, slide, idx + 1, mutedColor, fontFace);

        if (slideData.speakerNotes) {
            slide.addNotes(slideData.speakerNotes);
        }
    });

    // pptxgenjs resolves "nodebuffer" writes with a Buffer, matching the
    // Promise<Buffer> contract generatePdf.js uses.
    const buffer = await pres.write({ outputType: "nodebuffer" });
    return buffer;
};

// =========================
// Slide type renderers
// =========================

function renderSlideByType(slide, slideData, colors) {
    const { primaryColor, secondaryColor, textColor, mutedColor, fontFace } = colors;
    const type = slideData.type;

    switch (type) {
        case "title":
            renderTitleSlide(slide, slideData, colors);
            return;

        case "qa":
            renderSectionHeading(slide, slideData.title || "Questions & Answers", colors);
            renderContentList(slide, slideData.content, colors, { startY: 2.0 });
            return;

        case "comparison":
            renderSectionHeading(slide, slideData.title, colors);
            renderComparisonContent(slide, slideData.content, colors);
            return;

        case "process":
            renderSectionHeading(slide, slideData.title, colors);
            renderDiagramByLayout(slide, slideData, colors, "flow");
            return;

        case "timeline":
            renderSectionHeading(slide, slideData.title, colors);
            renderDiagramByLayout(slide, slideData, colors, "timeline");
            return;

        case "diagram":
            renderSectionHeading(slide, slideData.title, colors);
            renderDiagramByLayout(slide, slideData, colors, "components");
            return;

        case "chart":
            renderSectionHeading(slide, slideData.title, colors);
            renderContentList(slide, slideData.content, colors);
            return;

        case "conclusion":
            renderSectionHeading(slide, slideData.title, colors, { accent: true });
            renderContentList(slide, slideData.content, colors);
            return;

        case "content":
        default:
            renderSectionHeading(slide, slideData.title, colors);
            renderContentList(slide, slideData.content, colors);
            return;
    }
}

function renderTitleSlide(slide, slideData, colors) {
    const { primaryColor, mutedColor, fontFace } = colors;

    slide.addText(slideData.title || "Untitled Presentation", {
        x: 0.5,
        y: 2.6,
        w: 12.33,
        h: 1.2,
        align: "center",
        fontFace,
        fontSize: 40,
        bold: true,
        color: primaryColor
    });

    if (slideData.subtitle) {
        slide.addText(slideData.subtitle, {
            x: 0.5,
            y: 3.8,
            w: 12.33,
            h: 0.8,
            align: "center",
            fontFace,
            fontSize: 18,
            color: mutedColor
        });
    }
}

function renderSectionHeading(slide, title, colors, opts = {}) {
    const { primaryColor, secondaryColor, fontFace } = colors;

    if (opts.accent) {
        slide.addShape("rect", {
            x: 0,
            y: 0,
            w: 13.33,
            h: 1.1,
            fill: { color: secondaryColor },
            line: { color: secondaryColor }
        });
        slide.addText(title || "", {
            x: 0.5,
            y: 0.2,
            w: 12.33,
            h: 0.7,
            fontFace,
            fontSize: 26,
            bold: true,
            color: "FFFFFF"
        });
        return;
    }

    slide.addText(title || "", {
        x: 0.5,
        y: 0.4,
        w: 12.33,
        h: 0.8,
        fontFace,
        fontSize: 26,
        bold: true,
        color: primaryColor
    });

    slide.addShape("line", {
        x: 0.5,
        y: 1.25,
        w: 12.33,
        h: 0,
        line: { color: "D1D5DB", width: 1 }
    });
}

function renderContentList(slide, content, colors, opts = {}) {
    const { textColor, primaryColor, fontFace } = colors;
    const startY = opts.startY ?? 1.6;

    if (!Array.isArray(content) || content.length === 0) return;

    const bodyItems = [];

    content.forEach((item) => {
        if (typeof item === "string") {
            bodyItems.push({
                text: item,
                options: { bullet: true, color: textColor, fontFace, fontSize: 14 }
            });
            return;
        }

        if (item.heading) {
            bodyItems.push({
                text: item.heading,
                options: {
                    bullet: false,
                    bold: true,
                    color: primaryColor,
                    fontFace,
                    fontSize: 15,
                    breakLine: true,
                    paraSpaceBefore: 8
                }
            });
        }

        if (item.description) {
            bodyItems.push({
                text: item.description,
                options: {
                    bullet: true,
                    color: textColor,
                    fontFace,
                    fontSize: 13,
                    breakLine: true
                }
            });
        }
    });

    slide.addText(bodyItems, {
        x: 0.6,
        y: startY,
        w: opts.width || 12.1,
        h: 7.5 - startY - 0.6,
        valign: "top",
        lineSpacingMultiple: 1.15
    });
}

function renderComparisonContent(slide, content, colors) {
    const { textColor, primaryColor, fontFace } = colors;

    if (!Array.isArray(content) || content.length === 0) return;

    // Render each {heading, description} pair as a row in a two-column table
    // (heading | description) — a reasonable generic layout since pptAgent's
    // schema doesn't define a dedicated "left vs right" comparison shape.
    const rows = content.map((item) => {
        const heading = typeof item === "string" ? "" : item.heading || "";
        const description = typeof item === "string" ? item : item.description || "";
        return [
            {
                text: heading,
                options: { bold: true, color: primaryColor, fontFace, fontSize: 13, valign: "top" }
            },
            {
                text: description,
                options: { color: textColor, fontFace, fontSize: 13, valign: "top" }
            }
        ];
    });

    slide.addTable(rows, {
        x: 0.6,
        y: 1.6,
        w: 12.1,
        colW: [3.5, 8.6],
        border: { type: "solid", color: "E5E7EB", pt: 0.5 },
        autoPage: false
    });
}

function getDiagramNodes(slideData) {
    const source = Array.isArray(slideData.diagramData?.nodes)
        ? slideData.diagramData.nodes
        : Array.isArray(slideData.content)
            ? slideData.content
            : [];

    return source.slice(0, 5).map((node, index) => ({
        label: typeof node === "string"
            ? node
            : node.label || node.heading || `Item ${index + 1}`,
        description: typeof node === "string" ? "" : node.description || ""
    }));
}

function renderDiagramByLayout(slide, slideData, colors, defaultLayout) {
    const layout = ["flow", "timeline", "components"].includes(slideData.diagramData?.layout)
        ? slideData.diagramData.layout
        : defaultLayout;
    const nodes = getDiagramNodes(slideData);

    if (layout === "timeline") {
        renderTimelineDiagram(slide, nodes, colors);
    } else if (layout === "components") {
        renderComponentDiagram(slide, nodes, colors);
    } else {
        renderFlowDiagram(slide, nodes, colors);
    }
}

function renderDiagramNode(slide, node, colors, box) {
    const { primaryColor, textColor, fontFace } = colors;
    slide.addShape("rect", {
        x: box.x,
        y: box.y,
        w: box.w,
        h: box.h,
        rectRadius: 0.08,
        fill: { color: "F8FAFC" },
        line: { color: primaryColor, width: 1.2 }
    });

    slide.addText(node.label, {
        x: box.x + 0.12,
        y: box.y + 0.12,
        w: box.w - 0.24,
        h: node.description ? 0.5 : box.h - 0.24,
        align: "center",
        valign: "mid",
        fontFace,
        fontSize: 13,
        bold: true,
        color: primaryColor,
        breakLine: false,
        fit: "shrink"
    });

    if (node.description) {
        slide.addText(node.description, {
            x: box.x + 0.14,
            y: box.y + 0.68,
            w: box.w - 0.28,
            h: box.h - 0.78,
            align: "center",
            valign: "mid",
            fontFace,
            fontSize: 10,
            color: textColor,
            fit: "shrink"
        });
    }
}

function renderFlowDiagram(slide, nodes, colors) {
    if (nodes.length < 2) {
        renderContentList(slide, nodes.map((node) => ({
            heading: node.label,
            description: node.description
        })), colors);
        return;
    }

    const startX = 0.6;
    const y = 2.0;
    const totalWidth = 12.1;
    const gap = 0.45;
    const boxWidth = (totalWidth - gap * (nodes.length - 1)) / nodes.length;

    nodes.forEach((node, index) => {
        const x = startX + index * (boxWidth + gap);
        renderDiagramNode(slide, node, colors, { x, y, w: boxWidth, h: 2.8 });
        if (index < nodes.length - 1) {
            slide.addText(">", {
                x: x + boxWidth,
                y: y + 1.2,
                w: gap,
                h: 0.35,
                align: "center",
                fontSize: 18,
                bold: true,
                color: colors.primaryColor
            });
        }
    });
}

function renderTimelineDiagram(slide, nodes, colors) {
    if (nodes.length < 2) {
        renderFlowDiagram(slide, nodes, colors);
        return;
    }

    const startX = 1.0;
    const totalWidth = 11.3;
    const step = totalWidth / (nodes.length - 1);
    const lineY = 2.4;

    slide.addShape("line", {
        x: startX,
        y: lineY,
        w: totalWidth,
        h: 0,
        line: { color: colors.primaryColor, width: 2 }
    });

    nodes.forEach((node, index) => {
        const centerX = startX + index * step;
        slide.addShape("ellipse", {
            x: centerX - 0.12,
            y: lineY - 0.12,
            w: 0.24,
            h: 0.24,
            fill: { color: colors.primaryColor },
            line: { color: colors.primaryColor }
        });
        slide.addText(node.label, {
            x: centerX - 0.95,
            y: lineY + 0.3,
            w: 1.9,
            h: 0.55,
            align: "center",
            fontFace: colors.fontFace,
            fontSize: 12,
            bold: true,
            color: colors.primaryColor,
            fit: "shrink"
        });
        if (node.description) {
            slide.addText(node.description, {
                x: centerX - 1.0,
                y: lineY + 0.9,
                w: 2.0,
                h: 1.4,
                align: "center",
                valign: "top",
                fontFace: colors.fontFace,
                fontSize: 10,
                color: colors.textColor,
                fit: "shrink"
            });
        }
    });
}

function renderComponentDiagram(slide, nodes, colors) {
    if (nodes.length < 2) {
        renderFlowDiagram(slide, nodes, colors);
        return;
    }

    const columns = 2;
    const gapX = 0.55;
    const gapY = 0.35;
    const boxWidth = (12.1 - gapX) / columns;
    const boxHeight = 1.55;

    nodes.forEach((node, index) => {
        const row = Math.floor(index / columns);
        const column = index % columns;
        renderDiagramNode(slide, node, colors, {
            x: 0.6 + column * (boxWidth + gapX),
            y: 1.65 + row * (boxHeight + gapY),
            w: boxWidth,
            h: boxHeight
        });
    });
}

function addFooter(pres, slide, pageNumber, mutedColor, fontFace) {
    slide.addText(`Generated by AgentX  |  Page ${pageNumber}`, {
        x: 0.5,
        y: 7.1,
        w: 12.33,
        h: 0.3,
        align: "center",
        fontFace,
        fontSize: 8,
        color: mutedColor
    });
}

function stripHash(hex) {
    if (!hex || typeof hex !== "string") return null;
    return hex.replace(/^#/, "");
}

export default generatePpt;