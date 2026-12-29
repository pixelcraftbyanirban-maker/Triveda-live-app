import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ data: { loggedOut: true } });
  response.cookies.delete("triveda_session");
  return response;
}
