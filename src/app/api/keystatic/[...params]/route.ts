import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";

const hasGithubCredentials =
  Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID) &&
  Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_SECRET) &&
  Boolean(process.env.KEYSTATIC_SECRET);

const isConfigured =
  process.env.NODE_ENV !== "production" || hasGithubCredentials;

let cachedHandler: ReturnType<typeof makeRouteHandler> | null = null;

function getHandler() {
  if (!cachedHandler) {
    cachedHandler = makeRouteHandler({ config });
  }
  return cachedHandler;
}

function unconfiguredResponse() {
  return Response.json(
    {
      error:
        "Keystatic GitHub OAuth is not configured. Set KEYSTATIC_GITHUB_CLIENT_ID, KEYSTATIC_GITHUB_CLIENT_SECRET, and KEYSTATIC_SECRET.",
    },
    { status: 503 }
  );
}

export async function GET(request: Request) {
  if (!isConfigured) return unconfiguredResponse();
  return getHandler().GET(request);
}

export async function POST(request: Request) {
  if (!isConfigured) return unconfiguredResponse();
  return getHandler().POST(request);
}
