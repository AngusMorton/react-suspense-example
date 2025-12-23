import { Suspense, use } from "react";
import type { Route } from "./+types/home";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function loader() {
  return {
    top: delay(3000).then(() => "Top loaded (3s delay)"),
    bottom: delay(1000).then(() => "Bottom loaded (1s delay)"),
  };
}

function Deferred({ promise }: { promise: Promise<string> }) {
  return <p>{use(promise)}</p>;
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div>
      <h1>Suspense + HTTP Streaming Demo</h1>
      <Suspense fallback={<p>Loading top...</p>}>
        <Deferred promise={loaderData.top} />
      </Suspense>
      <Suspense fallback={<p>Loading bottom...</p>}>
        <Deferred promise={loaderData.bottom} />
      </Suspense>
    </div>
  );
}
