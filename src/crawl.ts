import { JSDOM } from "jsdom";
import { link } from "node:fs";
import { ConcurrentCrawler } from "./classes";

export type ExtractedPageData = {
  url: string;
  heading: string;
  first_paragraph: string;
  outgoing_links: string[];
  image_urls: string[];
};

export function normalizeURL(u: string) {
  const myURL = new URL(u);
  let path = myURL.pathname;
  while (path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  const host = myURL.host;
  const res = host + path;
  return res;
}

export function getHeadingFromHTML(html: string): string {
  if (!html || html.length == 0) {
    console.error("HTML can't be empty");
  }
  const dom = new JSDOM(html);
  const h1 =
    dom.window.document.querySelector("h1") ??
    dom.window.document.querySelector("h2");
  return (h1?.textContent ?? "").trim();
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
  const urls: string[] = [];
  const dom = new JSDOM(html);
  const linkElements = dom.window.document.querySelectorAll("a");

  for (const linkElement of linkElements) {
    const href = linkElement.getAttribute("href");
    if (href) {
      try {
        const urlObj = new URL(href, baseURL);
        urls.push(urlObj.href);
      } catch (err) {
        console.error(
          `error with invalid url: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }
  }
  return urls;
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
  const urls: string[] = [];
  const dom = new JSDOM(html);
  const imgs = dom.window.document.querySelectorAll("img");

  for (const img of imgs) {
    const src = img.getAttribute("src");
    if (src) {
      try {
        const urlObj = new URL(src, baseURL);
        urls.push(urlObj.href);
      } catch (err) {
        console.error(
          `error with invalid url: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }
  }
  return urls;
}

export function getFirstPar(html: string): string {
  const dom = new JSDOM(html);
  let firstPar = dom.window.document.querySelector("p")?.textContent;
  if (!firstPar) {
    firstPar = "";
  }
  return firstPar;
}

export function extractPageData(
  html: string,
  pageURL: string,
): ExtractedPageData {
  return {
    url: pageURL,
    heading: getHeadingFromHTML(html),
    first_paragraph: getFirstPar(html),
    outgoing_links: getURLsFromHTML(html, pageURL),
    image_urls: getImagesFromHTML(html, pageURL),
  };
}

export async function getHTML(url: string) {
  try {
    const webpage = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": "BootCrawler/1.0" },
    });

    if (!webpage.ok) {
      throw new Error(`Response status: ${webpage.status}`);
    }
    const contentType = webpage.headers.get("content-type");
    if (!contentType || !contentType.includes("text/html")) {
      console.warn("This page is not HTML");
      return;
    }
    const html = await webpage.text();
    // console.log(html);
    return html;
  } catch (err) {
    console.error(`could not fetch`);
  }
}

async function checkBase(base: string, current: string): Promise<boolean> {
  const currentURL = new URL(current);
  const baseURL = new URL(base);
  return currentURL.host == baseURL.host ? false : true;
}

export async function crawlPage(
  baseURL: string,
  currentURL: string = baseURL,
  pages: Record<string, ExtractedPageData> = {},
) {
  let count = 1;
  if (await checkBase(baseURL, currentURL)) {
    return pages;
  }
  const normURL = normalizeURL(currentURL);
  // if (normURL in pages) {
  //   pages[normURL]++;
  //   // console.log(normURL + ":" + pages[normURL]);
  //   return pages;
  // } else {
  //   pages[normURL] = 1;
  // }
  try {
    const pageHTML = (await getHTML(currentURL)) as string;
    if (!pageHTML) {
      return pages;
    }
    console.log(`Crawling ${currentURL}:${pages[normURL]}`);
    const urls = getURLsFromHTML(pageHTML, baseURL);

    for (let url of urls) {
      pages = await crawlPage(baseURL, url, pages);
    }
  } catch {
    return pages;
  }
  return pages;
}




export async function crawlSiteAsync(baseURL: string, maxConcurrency: number, maxPages: number){
    const crawler = new ConcurrentCrawler(baseURL, maxConcurrency,maxPages)
    return await crawler.crawl()
  }