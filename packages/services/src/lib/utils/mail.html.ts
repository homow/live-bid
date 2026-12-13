import path from "path";
import {readFileSync} from "fs";
import {getLocalDate} from "./time";
import {AppException} from "./app.exceptions";
import type {NormalizeClientInfoType} from "../../types";

/**
 * Shared options required to build an email from an HTML template.
 */
interface BuildEmailOptionsBase {
  /**
   * Email title displayed in the email template.
   */
  title: string;

  /**
   * Base URL of the application.
   *
   * @default process.env.APPLICATION_URL
   */
  siteUrl?: string;

  /**
   * Application name displayed in the email template.
   *
   * @default process.env.APPLICATION_NAME
   */
  siteName?: string;

  /**
   * Normalized client information used to populate client-related placeholders.
   */
  clientInfo: NormalizeClientInfoType;
}

/**
 * Options for building an email using a separate HTML content template.
 *
 * The content template is loaded from `public/html/{contentName}.html`.
 * Dynamic placeholders can be replaced using the `extra` object.
 */
interface BuildEmailOptionsWithHtml extends BuildEmailOptionsBase {
  /**
   * Must not be provided when using a separate HTML content template.
   */
  contentHtml?: never;

  /**
   * Name of the HTML content template without its `.html` extension.
   *
   * @example "login-verification"
   */
  contentName?: string;

  /**
   * Dynamic values used to replace placeholders in the content template.
   *
   * Each key replaces its corresponding `{{key}}` placeholder.
   *
   * @default {}
   */
  extra?: Record<string, string>;
}

/**
 * Options for building an email using HTML content provided directly.
 *
 * This option bypasses loading a separate content template.
 */
interface BuildEmailHtmlOptionsWithoutHtml extends BuildEmailOptionsBase {
  /**
   * Must not be provided when using inline HTML content.
   */
  extra?: never;

  /**
   * Must not be provided when using inline HTML content.
   */
  contentName?: never;

  /**
   * HTML content inserted into the main email layout.
   *
   * @default ""
   */
  contentHtml?: string;
}

/**
 * Supported options for building an email.
 *
 * Accepts either:
 * - A separate HTML content template with optional dynamic values.
 * - HTML content provided directly through `contentHtml`.
 */
type BuildEmailOptions =
  | BuildEmailOptionsWithHtml
  | BuildEmailHtmlOptionsWithoutHtml;

/**
 * Builds a complete email HTML document using the main email layout.
 *
 * Loads `public/html/email.html`, resolves the selected content source,
 * replaces client information, date and time placeholders, and injects
 * the email title and application information.
 *
 * Supported placeholders:
 *
 * **Client information**
 * - `{{ip}}`
 * - `{{browser}}`
 * - `{{os}}`
 * - `{{device}}`
 * - `{{country}}`
 * - `{{city}}`
 * - `{{lang}}`
 *
 * **Date and time**
 * - `{{miladiDate}}` — Gregorian date in `en-CA` format.
 * - `{{shamsiDate}}` — Persian calendar date in `fa-IR` format.
 * - `{{iranTime}}` — Current time in the `Asia/Tehran` timezone.
 * - `{{utcTime}}` — Current UTC time.
 *
 * **Application and email content**
 * - `{{title}}` — Email title.
 * - `{{siteName}}` — Application name.
 * - `{{siteUrl}}` — Application URL.
 * - `{{{content}}}` — Resolved HTML content.
 *
 * Client information fields with null values are replaced with `"Unknown"`.
 *
 * @param options - Email configuration and content source.
 *
 * @returns The completed email HTML document.
 *
 * @throws {AppException} Throws an exception with status code 500 if
 * the main layout or selected content template cannot be loaded or processed.
 *
 * @example
 * Using a separate HTML content template:
 * ```ts
 * const html = buildEmailHtml({
 *   title: "Verify your email",
 *   contentName: "email-verification",
 *   extra: {
 *     verificationUrl: "https://example.com/verify",
 *   },
 *   clientInfo,
 * });
 * ```
 *
 * @example
 * Using inline HTML content:
 * ```ts
 * const html = buildEmailHtml({
 *   title: "Welcome",
 *   contentHtml: "<h1>Welcome to Live Bid</h1>",
 *   clientInfo,
 * });
 * ```
 */
export const buildEmailHtml = (options: BuildEmailOptions): string => {
  const {
    title,
    contentName,
    clientInfo,
    extra = {},
    siteUrl = process.env.APPLICATION_URL!,
    siteName = process.env.APPLICATION_NAME!,
    contentHtml,
  } = options;

  try {
    const layoutPath: string = path.join(process.cwd(), "public/html/email.html");
    let html: string = readFileSync(layoutPath, "utf8");

    let content: string = "";

    if (contentName) {
      const contentPath: string = path.join(process.cwd(), `public/html/${contentName}.html`);
      let contentFile: string = readFileSync(contentPath, "utf8");

      for (const key in extra) {
        contentFile = contentFile.replaceAll(`{{${key}}}`, extra[key]);
      }

      content = contentFile;
    } else if (contentHtml) {
      content = contentHtml;
    }

    const clientMap: Record<string, string | null> = {
      ip: clientInfo.ip,
      browser: clientInfo.browser,
      os: clientInfo.os,
      device: clientInfo.device,
      country: clientInfo.country,
      city: clientInfo.city,
      lang: clientInfo.lang,
    };

    for (const key in clientMap) {
      html = html.replaceAll(`{{${key}}}`, clientMap[key] ?? "Unknown");
    }

    html = html.replaceAll("{{miladiDate}}", getLocalDate("en-CA"));
    html = html.replaceAll("{{shamsiDate}}", getLocalDate("fa-IR"));

    const now = new Date();
    html = html.replaceAll(
      "{{iranTime}}",
      now.toLocaleTimeString("fa-IR", {
        hour12: false,
        timeZone: "Asia/Tehran",
      }),
    );
    html = html.replaceAll("{{utcTime}}", now.toUTCString().split(" ")[4]);

    html = html.replaceAll("{{title}}", title);
    html = html.replaceAll("{{siteName}}", siteName);
    html = html.replaceAll("{{siteUrl}}", siteUrl);
    html = html.replaceAll("{{{content}}}", content);

    return html;
  } catch (e) {
    throw new AppException({
      statusCode: 500,
      code: (e as Error).message,
      message: "Failed to load email template, please check and try again.",
    });
  }
};
