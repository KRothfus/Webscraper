import { JSDOM } from "jsdom";
import { link } from "node:fs";

export type ExtractedPageData = {
  url: string;
  heading: string;
  firstParagraph: string;
  outgoingLinks: string[];
  imageURLs: string[];
};

export function normalizeURL(u: string) {
  const url = require("node:url");
  const myURL = url.parse(u);
  let path = myURL.path.trim();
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
  const jsdom = require("jsdom");
  const { JSDOM } = jsdom;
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

export function getImagesFromHTML(html: string): string[] {
  const urls: string[] = [];
  const dom = new JSDOM(html);
  const linkElements = dom.window.document.querySelectorAll("img");

  for (const linkElement of linkElements) {
    const src = linkElement.getAttribute("src");
    if (src) {
      try {
        const urlObj = new URL(src);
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
  let firstPar = dom.window.document.querySelector("p")?.textContent
  if(!firstPar){
    firstPar = ""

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
    firstParagraph: getFirstPar(html),
    outgoingLinks: getURLsFromHTML(html, pageURL),
    imageURLs: getImagesFromHTML(html),
  };
}
