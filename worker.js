export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/ovh") {
      return handleOvh(request, env);
    }

    return env.ASSETS.fetch(request);
  }
};

async function handleOvh(request, env) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }

  if (request.method !== "POST") {
    return Response.json(
      { error: "Используйте метод POST" },
      { status: 405 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Некорректный JSON" },
      { status: 400 }
    );
  }

  if (!body || !Array.isArray(body.messages)) {
    return Response.json(
      { error: "В запросе должен быть массив messages" },
      { status: 400 }
    );
  }

  const userKey = request.headers
    .get("Authorization")
    ?.replace("Bearer ", "");

  const apiKey = userKey || env.OVH_API_KEY;

  if (!apiKey) {
    return Response.json(
      {
        error:
          "Ключ OVHcloud не настроен. Добавьте OVH_API_KEY в настройках Worker."
      },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: body.model || "gpt-oss-20b",
          temperature: body.temperature ?? 0.3,
          response_format: body.response_format || {
            type: "json_object"
          },
          messages: body.messages
        })
      }
    );

    const text = await response.text();

    return new Response(text, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  } catch (error) {
    return Response.json(
      {
        error: "Не удалось подключиться к OVHcloud AI Endpoints",
        details: error.message
      },
      { status: 502 }
    );
  }
}
