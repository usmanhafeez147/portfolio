import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getPost, posts } from "@/data/posts";
import { profile } from "@/data/profile";

export const alt = "Article by Usman Hafeez";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export default async function PostOpengraphImage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  const title = post?.title ?? profile.name;
  const tags = post?.keywords.slice(0, 3).join(" · ") ?? "";

  const photo = await readFile(
    path.join(process.cwd(), "public", "usman-hafeez.jpg"),
  );
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #070b14 0%, #0f2a3a 100%)",
          color: "#f1f5f9",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 24,
          }}
        >
          <div style={{ display: "flex", color: "#5eead4" }}>
            usmanhafeez147.vercel.app/blog
          </div>
          <div style={{ display: "flex", color: "#94a3b8" }}>{tags}</div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 70 ? 54 : 64,
            fontWeight: 700,
            letterSpacing: -1.5,
            lineHeight: 1.15,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src={photoSrc}
              alt=""
              width={88}
              height={88}
              style={{ borderRadius: 44, border: "4px solid #5eead4" }}
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginLeft: 24,
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 600 }}>
                {profile.name}
              </div>
              <div style={{ fontSize: 24, color: "#cbd5e1" }}>
                {profile.title}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
