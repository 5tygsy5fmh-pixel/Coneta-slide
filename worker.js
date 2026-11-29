export default {
  async fetch(request, env, ctx) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: cors
      });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: cors
      });
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({
          error: "Invalid JSON"
        }),
        {
          status: 400,
          headers: {
            ...cors,
            "Content-Type": "application/json"
          }
        }
      );
    }

    const upstream = await fetch(
      "https://api.llm7.io/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: body.model || "DeepSeek-V4-Flash-0731",
          messages: body.messages || [],
          temperature: body.temperature ?? 0.3,
          max_tokens: body.max_tokens ?? 16000,
          stream: false
        })
      }
    );

    const text = await upstream.text();

    return new Response(text, {
      status: upstream.status,
      headers: {
        ...cors,
        "Content-Type": "application/json"
      }
    });
  }
};
