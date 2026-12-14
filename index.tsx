import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Town Hero: Build Your Neighbourhood" },
      { name: "description", content: "Build and improve an open-ended 3D town, run a shop, help neighbours and respond to town emergencies." },
      { property: "og:title", content: "Town Hero: Build Your Neighbourhood" },
      { property: "og:description", content: "Create homes, shops and parks, help your neighbours and grow your town without levels." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <iframe
      src="/game.html"
      title="Town Hero: Build Your Neighbourhood"
      className="fixed inset-0 h-full w-full border-0"
      allow="autoplay; fullscreen"
    />
  );
}
