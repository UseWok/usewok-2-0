import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/bluesky/jwks.json")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json(
          {
            keys: [
              {
                kty: "EC",
                crv: "P-256",
                alg: "ES256",
                use: "sig",
                kid: "usewok-bsky-mxna8vfz",
                x: "bwW-nf1KuFjVTRHuYFE7gJrBHBJ5FKKRdlv9ttsQIO0",
                y: "KSlYN0nno0Yc2W5iuuNiizhAl4Jf9SMMSlSFgzA_vAo"
              }
            ]
          },
          {
            headers: {
              "content-type": "application/json",
              "cache-control": "public, max-age=86400",
              "access-control-allow-origin": "*"
            }
          }
        );
      }
    }
  }
});