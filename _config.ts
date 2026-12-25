import { katex } from "@mdit/plugin-katex";
import shiki from "@shikijs/markdown-it";
import { transformerStyleToClass } from "@shikijs/transformers";
import { Features } from "lume/deps/lightningcss.ts";
import lume from "lume/mod.ts";
import { read } from "lume/core/utils/read.ts";
import attributes from "lume/plugins/attributes.ts";
import checkUrls from "lume/plugins/check_urls.ts";
import date from "lume/plugins/date.ts";
import esbuild from "lume/plugins/esbuild.ts";
import favicon from "lume/plugins/favicon.ts";
import feed from "lume/plugins/feed.ts";
import googleFonts from "lume/plugins/google_fonts.ts";
import icons from "lume/plugins/icons.ts";
import inline from "lume/plugins/inline.ts";
import jsonLd from "lume/plugins/json_ld.ts";
import lightningcss from "lume/plugins/lightningcss.ts";
import metas from "lume/plugins/metas.ts";
import minifyHTML from "lume/plugins/minify_html.ts";
import ogImages from "lume/plugins/og_images.ts";
import readingInfo from "lume/plugins/reading_info.ts";
import robots from "lume/plugins/robots.ts";
import sitemap from "lume/plugins/sitemap.ts";
import sourceMaps from "lume/plugins/source_maps.ts";
import svgo from "lume/plugins/svgo.ts";
import validateHtml from "lume/plugins/validate_html.ts";

import { toKebab } from "@/lib/utils.ts";

const shikiStyleToClass = transformerStyleToClass();

// Zenbones is not bundled with Shiki, so define its restrained cold palette here.
const zenbones = {
  light: {
    name: "zenbones-light",
    type: "light",
    colors: {
      "editor.background": "#f6f8fd",
      "editor.foreground": "#162040",
      "editorLineNumber.foreground": "#8794b8",
      "editor.selectionBackground": "#d6e0ff",
    },
    tokenColors: [
      {
        scope: ["comment", "punctuation.definition.comment"],
        settings: { foreground: "#6d7a9e", fontStyle: "italic" },
      },
      {
        scope: ["keyword", "storage", "storage.type", "keyword.control"],
        settings: { foreground: "#002fa7", fontStyle: "bold" },
      },
      {
        scope: ["string", "constant.character"],
        settings: { foreground: "#3b4c7a", fontStyle: "italic" },
      },
      {
        scope: ["constant.numeric", "constant.language"],
        settings: { foreground: "#002fa7" },
      },
      {
        scope: ["entity.name.function", "support.function"],
        settings: { foreground: "#0b122b", fontStyle: "bold" },
      },
      {
        scope: ["entity.name.type", "support.type"],
        settings: { foreground: "#2c3d70" },
      },
      {
        scope: ["variable", "meta.object-literal.key"],
        settings: { foreground: "#2a3554" },
      },
      {
        scope: ["punctuation", "meta.brace"],
        settings: { foreground: "#6d7a9e" },
      },
      {
        scope: ["entity.name.tag", "support.constant"],
        settings: { foreground: "#002fa7", fontStyle: "bold" },
      },
    ],
  },
  dark: {
    name: "zenbones-dark",
    type: "dark",
    colors: {
      "editor.background": "#111110",
      "editor.foreground": "#e8e6df",
      "editorLineNumber.foreground": "#68665f",
      "editor.selectionBackground": "#33221a",
    },
    tokenColors: [
      {
        scope: ["comment", "punctuation.definition.comment"],
        settings: { foreground: "#828078", fontStyle: "italic" },
      },
      {
        scope: ["keyword", "storage", "storage.type", "keyword.control"],
        settings: { foreground: "#ff6629", fontStyle: "bold" },
      },
      {
        scope: ["string", "constant.character"],
        settings: { foreground: "#b8b5ab", fontStyle: "italic" },
      },
      {
        scope: ["constant.numeric", "constant.language"],
        settings: { foreground: "#ff6629" },
      },
      {
        scope: ["entity.name.function", "support.function"],
        settings: { foreground: "#f4f3ee", fontStyle: "bold" },
      },
      {
        scope: ["entity.name.type", "support.type"],
        settings: { foreground: "#c9c6bc" },
      },
      {
        scope: ["variable", "meta.object-literal.key"],
        settings: { foreground: "#d6d4cc" },
      },
      {
        scope: ["punctuation", "meta.brace"],
        settings: { foreground: "#7c7a72" },
      },
      {
        scope: ["entity.name.tag", "support.constant"],
        settings: { foreground: "#ff6629", fontStyle: "bold" },
      },
    ],
  },
};

const markdown = {
  plugins: [
    katex,
    await shiki({
      themes: {
        light: zenbones.light,
        dark: zenbones.dark,
      },
      defaultColor: "light-dark()",
      transformers: [
        shikiStyleToClass,
        {
          pre(node) {
            const lang = this.options.lang;
            node.properties["data-lang"] = lang && lang !== "text" ? lang : "";
          },
        },
      ],
    }),
  ],
};

const cjkFontCache = new Map<
  string,
  Promise<
    Array<{
      name: string;
      data: ArrayBuffer;
      weight: 400 | 900;
      style: "normal";
    }>
  >
>();

function loadNotoSansSCSubset(segment: string) {
  const cached = cjkFontCache.get(segment);
  if (cached) {
    return cached;
  }

  const pending = (async () => {
    const cssUrl =
      `https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;900&text=${
        encodeURIComponent(segment)
      }`;
    const css = await fetch(cssUrl, {
      headers: { "User-Agent": "curl/8.0" },
    }).then((res) => res.text());

    const matches = [
      ...css.matchAll(
        /font-weight:\s*(400|900);[\s\S]*?src:\s*url\((https:\/\/[^)]+)\)/g,
      ),
    ];

    const fonts = await Promise.all(
      matches.map(async (match) => {
        const weight = Number(match[1]) as 400 | 900;
        const data = await fetch(match[2]).then((res) => res.arrayBuffer());
        return {
          name: "Noto Sans SC",
          data,
          weight,
          style: "normal" as const,
        };
      }),
    );

    return fonts;
  })();

  cjkFontCache.set(segment, pending);
  return pending;
}

const ogFonts = [
  {
    name: "Inter",
    weight: 400 as const,
    style: "normal" as const,
    data: (await read(
      "https://cdn.jsdelivr.net/npm/@fontsource/inter@5/files/inter-latin-400-normal.woff",
      true,
    )).buffer as ArrayBuffer,
  },
  {
    name: "Inter",
    weight: 900 as const,
    style: "normal" as const,
    data: (await read(
      "https://cdn.jsdelivr.net/npm/@fontsource/inter@5/files/inter-latin-900-normal.woff",
      true,
    )).buffer as ArrayBuffer,
  },
  {
    name: "JetBrains Mono",
    weight: 500 as const,
    style: "normal" as const,
    data: (await read(
      "https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5/files/jetbrains-mono-latin-500-normal.woff",
      true,
    )).buffer as ArrayBuffer,
  },
  {
    name: "JetBrains Mono",
    weight: 700 as const,
    style: "normal" as const,
    data: (await read(
      "https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5/files/jetbrains-mono-latin-700-normal.woff",
      true,
    )).buffer as ArrayBuffer,
  },
];

const site = lume({
  location: new URL("https://faya.sh"),
}, { markdown });

site
  .use(date())
  .use(icons({
    catalogs: [
      {
        id: "iconify",
        src: "https://api.iconify.design/{variant}/{name}.svg",
        variants: [
          "fa6-brands",
          "lucide",
        ],
      },
    ],
  }))
  .use(esbuild())
  .use(googleFonts({
    cssFile: "/fonts.css",
    fonts:
      "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=JetBrains+Mono:wght@400;500;700&family=Noto+Sans+SC:wght@400..900&display=swap",
  }))
  .use(lightningcss({
    options: {
      exclude: Features.LightDark,
    },
  }))
  .use(sourceMaps())
  .use(readingInfo())
  .preprocess([".md"], (pages) => {
    for (const page of pages) {
      if (!page.data.url.startsWith("/posts/")) {
        continue;
      }
      page.data.metas = {
        type: "article",
        ...page.data.metas,
      };
      page.data.jsonLd = {
        ...page.data.jsonLd,
        "@type": "BlogPosting",
        headline: "=title",
        description: "=description",
        datePublished: "=date",
        inLanguage: "=lang",
        image: "=metas.image",
        wordCount: "=readingInfo.words",
        url: "=url",
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": "=url",
        },
      };
    }
  })
  .use(ogImages({
    options: {
      width: 1200,
      height: 630,
      fonts: ogFonts,
      loadAdditionalAsset: async (code: string, segment: string) => {
        if (code === "emoji") {
          return "";
        }
        return await loadNotoSansSCSubset(segment);
      },
    },
  }))
  .use(favicon())
  .use(metas())
  .use(jsonLd())
  .use(svgo())
  .use(inline())
  .use(feed({
    query: "url^=/posts/ url!=/posts/",
    sort: "date=desc",
    info: {
      title: "=site",
      description: "My personal website",
      published: new Date(),
      lang: "en",
      authorName: "Fay Ash",
      authorUrl: "https://faya.sh/",
    },
    items: {
      title: "=title",
      description: "=description",
      published: "=date",
      content: "=children",
      lang: "=lang",
    },
  }))
  .use(sitemap())
  .use(robots({
    disallow: [
      "ClaudeBot",
      "Claude-SearchBot",
      "Claude-User",
      "Claude-Web",
      "anthropic-ai",
    ],
  }))
  .use(attributes())
  .process([".html"], (pages) => {
    for (const page of pages) {
      if (page.document?.querySelector(".katex")) {
        const link = page.document.createElement("link");
        link.setAttribute("rel", "stylesheet");
        link.setAttribute("href", "/katex.css");
        page.document.head.appendChild(link);
      }
    }
  })
  .use(checkUrls())
  .use(validateHtml({
    rules: {
      "no-inline-style": ["error", {
        allowedProperties: [
          "text-align",
          "view-transition-name",
          "top",
          "height",
          "width",
          "margin-right",
          "vertical-align",
        ],
      }],
      "attribute-boolean-style": "off",
    },
  }))
  .use(minifyHTML({
    options: {
      keep_closing_tags: true,
      keep_html_and_head_opening_tags: true,
    },
  }))
  .add("style.css")
  .add("js")
  .filter("spread", (value: Record<string, unknown>) => {
    if (!value || typeof value !== "object") {
      return "";
    }

    return Object.entries(value).map(([key, val]) => {
      const name = toKebab(key);
      if (val === true) {
        return name;
      }
      if (val === false || val === null || val === undefined) {
        return "";
      }
      return `${name}="${String(val).replace(/"/g, "&quot;")}"`;
    }).filter(Boolean).join(" ");
  })
  .ignore("README.md")
  .add([".svg", ".jpg"])
  .add("npm:katex/dist/katex.min.css", "/katex.css")
  .add("npm:katex/dist/fonts/**", "/fonts");

site.process([".css"], (files) => {
  for (const file of files) {
    if (file.outputPath === "/style.css") {
      file.text += "\n" + shikiStyleToClass.getCSS();
    }
  }
});

export default site;
