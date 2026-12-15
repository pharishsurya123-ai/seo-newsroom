import React from "react";
import { getAllSiteUrls, isGoogleIndexingConfigured } from "@/lib/indexing";
import { getBaseUrl } from "@/lib/utils";
import { IndexingHubClient } from "@/components/admin/IndexingHubClient";

export const dynamic = "force-dynamic";

export default async function AdminIndexingPage() {
  const allUrls = await getAllSiteUrls();
  const baseUrl = getBaseUrl();
  const googleApiConfigured = isGoogleIndexingConfigured();

  return (
    <IndexingHubClient
      initialUrls={allUrls}
      baseUrl={baseUrl}
      googleApiConfigured={googleApiConfigured}
    />
  );
}
