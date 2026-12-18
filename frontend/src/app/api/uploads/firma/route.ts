import { NextResponse } from "next/server";
import { fetchBackendConSesion } from "@/lib/servidor";

export async function POST() {
  const response = await fetchBackendConSesion("/api/uploads/firma", {
    method: "POST",
  });

  const texto = await response.text();
  return new NextResponse(texto, {
    status: response.status,
    headers: {
      "Content-Type":
        response.headers.get("content-type") ?? "application/json",
    },
  });
}
