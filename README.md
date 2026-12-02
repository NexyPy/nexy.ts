# Nexy for TypeScript and JavaScript

Nexy for TypeScript runs a Nexy project in TypeScript or JavaScript, with the same file routes, layouts and islands, on Node, Bun or Deno.

Status: this repository holds the contract and the examples. Nothing runs yet: the route compiler, the dev server and the CLI are still to be written.

## The contract

1. A route is a file under `src/routes`. The path of the file is the URL, as in the Python port.
2. A `.nexy` file holds a TypeScript frontmatter and a JSX template, in the shape Astro uses.
3. A `layout.nexy` in a folder wraps the pages below it and receives them through `<slot />`.
4. An island is a component marked with `client:load`, `client:idle`, `client:visible` or `client:only`. It mounts in the browser; without a marker it renders on the server only.
5. The same project runs on Node, Bun and Deno without a code change.

The frontmatter is the body of the module. The template is the value it renders. A route compiler types `props` from the file name: `[slug].nexy` gives `props.slug: string`.

## A page

`src/routes/posts/[slug].nexy`

```nexy
---
import Comments from "@/components/Comments.tsx";
import { notFound } from "nexy";
import { getPost } from "@/posts";

export const revalidate = 30;

const { slug } = props;
const post = await getPost(slug);
if (!post) notFound();

export const metadata = { title: post.title, description: post.excerpt };
---
<article>
  <h1>{post.title}</h1>
  <p>{post.excerpt}</p>
  <Comments postId={post.id} client:visible />
</article>
```

## A layout

`src/routes/posts/layout.nexy`

```nexy
---
import { Vite } from "nexy";
import SiteNav from "@/components/SiteNav.tsx";

const { metadata } = props;
---
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  {metadata.html()}
  <Vite />
</head>
<body>
  <SiteNav client:load />
  <main><slot /></main>
</body>
</html>
```

## An island

`src/components/Comments.tsx`

```tsx
import { useEffect, useState } from "react";

export default function Comments({ postId }: { postId: number }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/posts/${postId}/comments`)
      .then((response) => response.json())
      .then((body: { count: number }) => setCount(body.count));
  }, [postId]);

  return (
    <p className="text-sm">
      {count === null ? "Loading comments" : `${count} comments`}
    </p>
  );
}
```

A `.nexy` template writes `class`, as HTML does. The compiler maps it to `className` when the value reaches a React island. A `.tsx` island writes `className` itself, because React reads it.

## What the port reuses

- The Vite pipeline of Nexy: the same plugins, the same `__nexy__/` output, the same Tailwind handling.
- The islands runtime, which mounts React, Preact, Vue, Svelte and Solid components.
- The metadata, `revalidate` and cache rules.

The route compiler, the dev server and the CLI are rewritten in TypeScript, because they are Python in the reference port.

## Roadmap

1. The route compiler: `.nexy` to a module that renders the same HTML as the Python port for the same route.
2. The dev server and the production server on Node.
3. Islands and server rendering.
4. Bun and Deno.
5. A conformance suite shared with the other ports, comparing the HTML each one renders.

## The other ports

- `nexy`: Python, the reference.
- `nexy.rs`: Rust, with the `view!` macro.
- `nexy.yk`: Yidika, with an HTML template.

## License

MIT
