export async function GET(request: Request) {
  if (
    process.env.VERCEL_ENV === "preview" &&
    new URL(request.url).searchParams.get("check") === "kt4"
  ) {
    console.error("EXOVET_KT4_HEALTH_FAILURE /api/health: simulated dependency failure");
    return Response.json({ ok: false, code: "EXOVET_KT4_HEALTH_FAILURE" }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
  return Response.json({
    ok: true,
    layer: "server",
    message: "Запрос прошёл от браузера до серверного маршрута",
  });
}
