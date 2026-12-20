
/*
 sy2 Scratch Profile
 Cloudflare Workers
*/
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "public, max-age=60"
};

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method !== "GET" || url.pathname !== "/") {
      return new Response("Not found", {
        status: 404,
        headers: cors
      });
    }

    const username = url.searchParams.get("username") || "";

    if (!/^[A-Za-z0-9_-]{1,30}$/.test(username)) {
      return Response.json(
        { error: "Invalid username" },
        { status: 400, headers: cors }
      );
    }

    try {
      const api = "https://api.scratch.mit.edu/users/" +
        encodeURIComponent(username);

      const response = await fetch(api, {
        headers: { "Accept": "application/json" }
      });

      const body = await response.text();

      return new Response(body, {
        status: response.status,
        headers: {
          ...cors,
          "Content-Type":
            response.headers.get("Content-Type") ||
            "application/json; charset=utf-8"
        }
      });
    } catch {
      return Response.json(
        { error: "Scratch API request failed" },
        { status: 502, headers: cors }
      );
    }
  }
};
