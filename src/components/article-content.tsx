import { createElement } from "react";

export type ArticleNode = {
  tag: string;
  text?: string;
  href?: string;
  children?: ArticleNode[];
};

export function ArticleContent({
  nodes,
  reveal = true,
}: {
  nodes: ArticleNode[];
  reveal?: boolean;
}) {
  return nodes.map((node, index) => {
    if (node.tag === "text") return node.text;
    const props =
      node.tag === "a"
        ? {
            href: node.href,
            target: node.href?.startsWith("https://") ? "_blank" : undefined,
            rel: node.href?.startsWith("https://")
              ? "noopener noreferrer"
              : undefined,
            key: index,
          }
        : { key: index };
    const block =
      reveal &&
      ["h1", "h2", "h3", "h4", "p", "pre", "ul", "ol", "blockquote"].includes(
        node.tag,
      );
    return createElement(
      node.tag,
      { ...props, ...(block ? { "data-reveal": "fade" } : {}) },
      node.children?.length ? (
        <ArticleContent nodes={node.children} reveal={false} />
      ) : undefined,
    );
  });
}
