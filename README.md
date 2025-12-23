# React Suspense + HTTP Streaming Demo

This is a technical demonstration showing how React Suspense uses HTTP streaming to progressively send HTML to the browser.

## How It Works

The demo has two components wrapped in separate `<Suspense>` boundaries:

- **Top component**: 3 second delay
- **Bottom component**: 1 second delay

With HTTP streaming, the server sends the initial HTML shell immediately with loading placeholders, then streams in the resolved content as each promise completes. Because the bottom component resolves first (1s), it appears before the top component (3s) — demonstrating **out-of-order streaming**.

## Running the Demo

```bash
pnpm install
pnpm dev
```

Then open http://localhost:5173 in your browser.

## Verifying HTTP Streaming

### Method 1: Chrome DevTools (Network Tab)

1. Open DevTools → Network tab
2. Refresh the page
3. Click on the document request (the HTML file)
4. Look for these indicators:
   - **Response Headers**: `Transfer-Encoding: chunked` confirms streaming when run locally over HTTP/1.1.
   - **Timing tab**: The "Content Download" phase will show ~3 seconds (the time to stream all chunks)
   - **Size**: The response size grows over time as chunks arrive

### Method 2: Chrome DevTools (View Source vs Inspect)

1. **View Page Source** (`Ctrl+U`): Shows the raw streamed HTML with:
   - Initial fallback content (`<p>Loading top...</p>`)
   - `<script>` tags at the bottom that contain the resolved data
   - Template elements with the actual content to be swapped in
2. **Inspect Element**: Shows the final DOM after JavaScript has replaced the fallbacks

The difference between these two views proves that content is streamed as HTML and then swapped via client-side JavaScript.

### Method 3: curl with Timing

```bash
# Watch the response stream in real-time
# You'll see the initial HTML immediately, then more content after 1s and 3s
curl -sS -N \
  --http1.1 \
  -H 'Accept-Encoding: identity' \
  -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" \
  --trace-time \
  --trace-ascii \
  - http://localhost:5173/ | stdbuf -o0 awk '{ print strftime("%H:%M:%S"), $0; fflush(); }'
```

With `-N` (no buffer), you can observe:

1. Initial HTML arrives immediately (includes `<p>Loading top...</p>` and `<p>Loading bottom...</p>`)
2. After ~1 second: A `<script>` tag streams in with the bottom component's data
3. After ~3 seconds: A `<script>` tag streams in with the top component's data

### Method 4: Inspect Raw HTML Structure

View the page source to see the streaming mechanism. You'll find:

```html
<!-- Initial placeholder with a unique ID -->
<p>Loading top...</p>

<!-- ... later in the document, streamed after the promise resolves ... -->
<script>
  // React's streaming runtime swaps the placeholder with real content
  $RC("B:0", "S:0");
</script>
<template id="S:0"><p>Top loaded (3s delay)</p></template>
```

This "out-of-order streaming" pattern allows React to:

1. Send the HTML shell immediately
2. Stream resolved content as it becomes available
3. Use client-side JS to swap placeholders with actual content

## Key Files

- `app/routes/home.tsx` - The main demo component with Suspense boundaries
- `app/root.tsx` - Root layout with required Scripts component
- `react-router.config.ts` - SSR enabled (`ssr: true`)

## Why This Matters

HTTP streaming with Suspense provides:

- **Faster Time to First Byte (TTFB)**: Browser receives HTML immediately
- **Progressive rendering**: Users see content as it loads
- **Better perceived performance**: Loading states appear instantly
