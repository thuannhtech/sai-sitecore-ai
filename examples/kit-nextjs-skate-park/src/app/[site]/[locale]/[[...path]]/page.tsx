import { isDesignLibraryPreviewData } from "@sitecore-content-sdk/nextjs/editing";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import { SiteInfo } from "@sitecore-content-sdk/nextjs";
import sites from ".sitecore/sites.json";
import { routing } from "src/i18n/routing";
import scConfig from "sitecore.config";
import client from "src/lib/sitecore-client";
import Layout, { RouteFields } from "src/Layout";
import components from ".sitecore/component-map";
import Providers from "src/Providers";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale, getMessages } from "next-intl/server";
import { ComponentPropsCollection } from "@sitecore-content-sdk/nextjs";
import { Page as PageData } from "@sitecore-content-sdk/nextjs";
import { getServerUser } from 'src/lib/ordercloud/server-auth';
import { MeUser } from "ordercloud-javascript-sdk";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type PageProps = {
  params: Promise<{
    site: string;
    locale: string;
    path?: string[];
    [key: string]: string | string[] | undefined;
  }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};
type PageWithComponentProps = PageData & {
  componentProps: ComponentPropsCollection;
};

const injectUserIntoComponentProps = (
  page: PageData,
  componentProps: ComponentPropsCollection,
  user: MeUser | null
) => {
  const injectIntoPlaceholders = (placeholders?: Record<string, any[]>) => {
    if (!placeholders) {
      return;
    }

    for (const renderings of Object.values(placeholders)) {
      for (const rendering of renderings) {
        if (rendering.componentName === "MenuHeader" && rendering.uid) {
          rendering.fields = {
            ...(rendering.fields as Record<string, unknown> | undefined),
            user,
          };

          componentProps[rendering.uid] = {
            ...(componentProps[rendering.uid] as Record<string, unknown>),
            user,
          };
        }

        if (rendering.placeholders) {
          injectIntoPlaceholders(
            rendering.placeholders as Record<string, any[]>
          );
        }
      }
    }
  };

  injectIntoPlaceholders(
    page.layout.sitecore.route?.placeholders as Record<string, any[]> | undefined
  );
};

const injectActivationStatusIntoComponentProps = (
  page: PageData,
  componentProps: ComponentPropsCollection,
  status?: string
) => {
  const injectIntoPlaceholders = (placeholders?: Record<string, any[]>) => {
    if (!placeholders) {
      return;
    }

    for (const renderings of Object.values(placeholders)) {
      for (const rendering of renderings) {
        if (rendering.componentName === 'AccountActivationStatus' && rendering.uid) {
          rendering.fields = {
            ...(rendering.fields as Record<string, unknown> | undefined),
            status: {
              value: status,
            },
          };

          componentProps[rendering.uid] = {
            ...(componentProps[rendering.uid] as Record<string, unknown>),
            fields: {
              ...((componentProps[rendering.uid] as Record<string, unknown> | undefined)?.fields as
                | Record<string, unknown>
                | undefined),
              status: {
                value: status,
              },
            },
          };
        }

        if (rendering.placeholders) {
          injectIntoPlaceholders(
            rendering.placeholders as Record<string, any[]>
          );
        }
      }
    }
  };

  injectIntoPlaceholders(
    page.layout.sitecore.route?.placeholders as Record<string, any[]> | undefined
  );
};


const prefetchFormsIntoComponentProps = async (
  page: PageData,
  componentProps: ComponentPropsCollection
) => {
  const contextId =
    process.env.SITECORE_EDGE_CONTEXT_ID ||
    process.env.NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID ||
    '6OM3uBKqOwHRtBezsycWJ0';
  const edgeUrl =
    process.env.SITECORE_EDGE_URL ||
    process.env.NEXT_PUBLIC_SITECORE_EDGE_URL ||
    'https://edge-platform.sitecorecloud.io';

  const promises: Promise<void>[] = [];

  const inspectPlaceholders = (placeholders?: Record<string, any[]>) => {
    if (!placeholders) return;
    for (const renderings of Object.values(placeholders)) {
      for (const rendering of renderings) {
        if (rendering.componentName === 'Form' && rendering.uid && rendering.params?.FormId) {
          const formId = rendering.params.FormId;
          const uid = rendering.uid;
          if (!componentProps[uid] || !(componentProps[uid] as any)?.formHtml) {
            promises.push(
              (async () => {
                try {
                  const url = `${edgeUrl.replace(/\/+$/, '')}/v1/forms/publisher/${formId}?sitecoreContextId=${contextId}`;
                  const rsp = await fetch(url, {
                    method: 'GET',
                    next: { revalidate: 60, tags: [`form-${formId}`] },
                  });
                  if (rsp.ok) {
                    const formHtml = await rsp.text();
                    componentProps[uid] = {
                      ...((componentProps[uid] as Record<string, unknown>) || {}),
                      formHtml,
                    };
                  }
                } catch (e) {
                  console.error(`[Form Prefetch Error] Form ${formId}:`, e);
                }
              })()
            );
          }
        }
        if (rendering.placeholders) {
          inspectPlaceholders(rendering.placeholders as Record<string, any[]>);
        }
      }
    }
  };

  inspectPlaceholders(page.layout.sitecore.route?.placeholders as Record<string, any[]> | undefined);
  if (promises.length > 0) {
    await Promise.all(promises);
  }
};

export default async function Page({ params, searchParams }: PageProps) {
  const { site, locale: pathLocale, path } = await params;
  const editingParams = await searchParams;
  const draft = await draftMode();

  // Resolve the actual locale: prioritize search params in draft mode (Editor), otherwise use path locale
  const locale = (draft.isEnabled && (editingParams.sc_lang as string || editingParams.language as string)) || pathLocale;
  const pagePath = path ?? [];

  // Set site and locale to be available in src/i18n/request.ts for fetching the dictionary
  setRequestLocale(`${site}_${locale}`);

  // Fetch the page data and messages in parallel
  const [page, messages] = await Promise.all([

    draft.isEnabled
      ? isDesignLibraryPreviewData(editingParams)
        ? client.getDesignLibraryData(editingParams)
        : client.getPreview(editingParams)
      : client.getPage(pagePath, { site, locale }),
    getMessages(),

  ]);

  // If the page is not found, return a 404
  if (!page) {
   
    notFound();
  }

  // Fetch the component data from Sitecore (Likely will be deprecated) 
  const componentProps = await client.getComponentData(
    page.layout,
    {},
    components
  );

  const enrichedPage: PageWithComponentProps = {
    ...page,
    componentProps,
  };


  const user = await getServerUser();
  injectUserIntoComponentProps(page, componentProps, user);
  const status = typeof editingParams.status === 'string' ? editingParams.status : undefined;
  injectActivationStatusIntoComponentProps(page, componentProps, status);
  await prefetchFormsIntoComponentProps(page, componentProps);

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Providers page={page} componentProps={enrichedPage} user={user} locale={locale}>
        <Layout page={page} />
      </Providers>
    </NextIntlClientProvider>
  );
}

// This function gets called at build and export time to determine
// pages for SSG ("paths", as tokenized array).
export const generateStaticParams = async () => {
  if (process.env.NODE_ENV !== "development" && scConfig.generateStaticPaths) {
    // Filter sites to only include the sites this starter is designed to serve.
    // This prevents cross-site build errors when multiple starters share the same XM Cloud instance.
    const defaultSite = scConfig.defaultSite;
    const allowedSites = defaultSite
      ? sites
        .filter((site: SiteInfo) => site.name === defaultSite)
        .map((site: SiteInfo) => site.name)
      : sites.map((site: SiteInfo) => site.name);

    return await client.getAppRouterStaticParams(
      allowedSites,
      routing.locales.slice()
    );
  }

  return [];
};

// Metadata fields for the page.
export const generateMetadata = async ({ params }: PageProps) => {
  const { path, site, locale } = await params;
  const pagePath = path ?? [];

  // The same call as for rendering the page. Should be cached by default react behavior
  const page = await client.getPage(pagePath, { site, locale });
  const routeFields = page?.layout.sitecore.route?.fields as
    | (RouteFields & Record<string, { value?: string | { src?: string } } | undefined>)
    | undefined;

  const getFieldText = (key: string): string | undefined => {
    const val = routeFields?.[key]?.value;
    return typeof val === "string" && val.trim() ? val.trim() : undefined;
  };

  const title =
    getFieldText("baseMetadataTitle") ||
    getFieldText("Title") ||
    "Page";
  const description = getFieldText("baseMetadataDescription");
  const keywords = getFieldText("baseMetadataKeywords");
  const author = getFieldText("baseMetadataAuthor");
  const ogTitle = getFieldText("baseOgTitle") || title;
  const ogDescription = getFieldText("baseOgDescription") || description;
  const ogImageVal = routeFields?.baseOgImage?.value;
  const ogImageSrc =
    typeof ogImageVal === "object" && ogImageVal?.src ? ogImageVal.src : undefined;

  return {
    title,
    ...(description ? { description } : {}),
    ...(keywords ? { keywords } : {}),
    ...(author ? { authors: [{ name: author }] } : {}),
    openGraph: {
      title: ogTitle,
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(ogImageSrc ? { images: [{ url: ogImageSrc }] } : {}),
      type: (getFieldText("baseOgType") as "website" | "article") || "website",
    },
  };
};
