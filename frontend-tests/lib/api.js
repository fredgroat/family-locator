const BASE = "http://localhost:3000/api";

async function request(method, path, body = null) {
  const url = `${BASE}${path}`;
  const options = {
    method,
    headers: { "Content-Type": "application/json" }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  const text = await res.text();

  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }

  return {
    ok: res.ok,
    status: res.status,
    data: json
  };
}

module.exports = { request };
