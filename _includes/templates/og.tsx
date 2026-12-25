export default function (data: Lume.Data) {
  const url = String(data.url ?? "/");
  const isHome = url === "/";
  const isPostsIndex = url === "/posts/";
  const route = isHome ? "CD ~" : "/POSTS";

  const title = isHome
    ? "FAY ASH"
    : isPostsIndex
    ? "/POSTS"
    : String(data.title ?? "Fay Ash");

  const description = isHome
    ? "Systems, Kernel Lisp, and technical notes."
    : isPostsIndex
    ? "Writing archive on systems, programming languages, and notes."
    : String(data.description ?? "");

  const dateStr = data.date instanceof Date
    ? data.date.toISOString().slice(0, 10)
    : "";
  const readingInfo = data.readingInfo as
    | { words?: number; minutes?: number }
    | undefined;

  const metaLeft = isHome
    ? "GITHUB/YAOSHIU  ·  STEAM  ·  PSN  ·  SWITCH"
    : isPostsIndex
    ? "WRITING ARCHIVE  ·  EN / ZH"
    : [
      dateStr,
      readingInfo?.minutes ? `${readingInfo.minutes} MIN READ` : "",
      readingInfo?.words ? `${readingInfo.words} WORDS` : "",
    ].filter(Boolean).join("  ·  ");

  const titleFontSize = isHome || isPostsIndex
    ? 124
    : title.length > 34
    ? 60
    : title.length > 18
    ? 72
    : 84;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        backgroundColor: "#002FA7",
        color: "#FFFFFF",
        fontFamily: "Inter, Noto Sans SC",
      }}
    >
      {/* Top architectural rail */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "32px 64px",
          borderBottom: "2px solid rgba(255, 255, 255, 0.28)",
          fontFamily: "JetBrains Mono",
          fontSize: 20,
          letterSpacing: "0.08em",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontWeight: 700 }}>FAYA.SH</span>
          <span style={{ color: "rgba(255, 255, 255, 0.5)" }}>/</span>
          <span
            style={{
              backgroundColor: "#FFFFFF",
              color: "#002FA7",
              padding: "4px 12px",
              fontWeight: 700,
            }}
          >
            {route}
          </span>
        </div>
        <span style={{ color: "rgba(255, 255, 255, 0.72)", fontWeight: 500 }}>
          FAY ASH
        </span>
      </div>

      {/* Main monumental title area */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
          padding: "44px 64px",
          gap: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: titleFontSize,
            fontWeight: 900,
            lineHeight: isHome || isPostsIndex ? 0.92 : 1.12,
            letterSpacing: isHome || isPostsIndex ? "-0.055em" : "-0.035em",
          }}
        >
          <span>{title}</span>
          {isHome
            ? (
              <span
                style={{
                  display: "flex",
                  width: 44,
                  height: 98,
                  marginLeft: 18,
                  backgroundColor: "#FFFFFF",
                }}
              />
            )
            : null}
        </div>

        {description
          ? (
            <div
              style={{
                display: "flex",
                fontSize: 28,
                fontWeight: 400,
                lineHeight: 1.5,
                color: "rgba(255, 255, 255, 0.78)",
                maxWidth: 960,
              }}
            >
              {description}
            </div>
          )
          : null}
      </div>

      {/* Bottom architectural rail */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "28px 64px",
          borderTop: "2px solid rgba(255, 255, 255, 0.28)",
          fontFamily: "JetBrains Mono",
          fontSize: 18,
          letterSpacing: "0.06em",
        }}
      >
        <span style={{ color: "rgba(255, 255, 255, 0.76)", fontWeight: 500 }}>
          {metaLeft}
        </span>
        <span style={{ color: "#FFFFFF", fontWeight: 700 }}>
          HTTPS://FAYA.SH
        </span>
      </div>
    </div>
  );
}
