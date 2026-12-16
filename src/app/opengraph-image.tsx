import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "منصة نور — القرآن الكريم، الحديث، مواقيت الصلاة، وبث الحرمين";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default async function OpengraphImage() {
  const tajawal = await readFile(
    path.join(process.cwd(), "src/assets/fonts/Tajawal-Bold.ttf"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #08182a 0%, #102a43 55%, #173b57 100%)",
          color: "#ffffff",
          padding: "64px 72px",
          position: "relative",
          fontFamily: "Tajawal",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "radial-gradient(circle at 85% 15%, rgba(198,161,91,0.22), transparent 45%), radial-gradient(circle at 10% 90%, rgba(198,161,91,0.12), transparent 40%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -120,
            top: -180,
            width: 520,
            height: 520,
            borderRadius: "50%",
            border: "1px solid rgba(198,161,91,0.22)",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 24, position: "relative" }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 28,
              background: "rgba(198,161,91,0.14)",
              border: "1px solid rgba(198,161,91,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#E4CC91",
              fontSize: 46,
              fontWeight: 700,
            }}
          >
            نور
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 26, color: "#E4CC91" }}>منصة نور</div>
            <div style={{ fontSize: 18, color: "rgba(255,255,255,0.55)", marginTop: 4 }}>
              رفيقك في العبادة
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ fontFamily: "Tajawal", fontSize: 56, color: "#F7EFDC", lineHeight: 1.5 }}>
            ﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontSize: 34,
              color: "rgba(255,255,255,0.9)",
            }}
          >
            القرآن الكريم · حديث اليوم · التقويم الهجري · مواقيت الصلاة · بث الحرمين
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: 22,
            fontSize: 20,
            color: "rgba(255,255,255,0.55)",
            position: "relative",
          }}
        >
          <div style={{ display: "flex" }}>مصادر موثّقة — بلا حسابات — مجانية بالكامل</div>
          <div style={{ display: "flex", color: "#E4CC91" }}>nur</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Tajawal", data: tajawal, style: "normal", weight: 700 }],
    },
  );
}
