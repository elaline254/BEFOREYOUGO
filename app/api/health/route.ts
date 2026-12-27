export function GET() {
  return Response.json({
    ok: true,
    app: "beforeyougo",
    status: "starter",
    timestamp: new Date().toISOString(),
  });
}
