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
