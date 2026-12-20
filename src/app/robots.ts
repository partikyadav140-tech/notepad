import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/features", "/showcase", "/mobile", "/security", "/login", "/signup", "/privacy"],
        disallow: ["/admin", "/api", "/dashboard", "/notes", "/diaries", "/settings", "/favorites", "/archived", "/archive", "/trash", "/calendar"],
      },
    ],
  };
}
