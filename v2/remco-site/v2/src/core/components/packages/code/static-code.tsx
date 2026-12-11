import { cacheLife } from "next/cache";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import rust from "shiki/langs/rust.mjs";
import shellscript from "shiki/langs/shellscript.mjs";
import toml from "shiki/langs/toml.mjs";
import githubDark from "shiki/themes/github-dark.mjs";
import githubLight from "shiki/themes/github-light.mjs";

type Props = {
  name: string;
  lang: "rust" | "toml" | "shellscript";
  contents: string;
};

async function highlight(lang: Props["lang"], contents: string) {
  "use cache";
  cacheLife("max");

  const highlighter = await createHighlighterCore({
    themes: [githubLight, githubDark],
    langs: [rust, toml, shellscript],
    engine: createJavaScriptRegexEngine(),
  });
  const html = highlighter.codeToHtml(contents, {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });
  highlighter.dispose();
  return html;
}

export async function StaticCode({ name, lang, contents }: Props) {
  return (
    <figure className="overflow-hidden rounded-[3px] border border-(--color-border-subtle)">
      <figcaption className="border-b border-(--color-border-subtle) px-4 py-2.5 font-mono text-[11px] text-muted-foreground">
        {name}
      </figcaption>
      <div
        className="pk-shiki overflow-x-auto font-mono text-xs leading-6"
        dangerouslySetInnerHTML={{ __html: await highlight(lang, contents) }}
      />
    </figure>
  );
}
