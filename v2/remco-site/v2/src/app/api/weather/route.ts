import { getLemmerWeather } from "@/core/lib/weather";

export async function GET() {
  const weather = await getLemmerWeather();
  return Response.json(weather, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" },
  });
}
