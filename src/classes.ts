import pLimit, { LimitFunction } from "p-limit";
import { getURLsFromHTML, normalizeURL } from "./crawl";

export class ConcurrentCrawler {
  baseURL: string;
  pages: Record<string, number>;
  limit: LimitFunction;
  constructor(
    baseURL: string,
    maxConcurrent: number,
    pages: Record<string, number> = {},
  ) {
    this.baseURL = baseURL;
    this.pages = pages;
    this.limit = pLimit(maxConcurrent);
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (!(normalizedURL in this.pages)) {
      this.pages[normalizedURL] = 1;
      return true;
    }
    return false;
  }

  private async getHTML(url: string) {
    return await this.limit(async () => {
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
        return html;
      } catch (err) {
        console.error(`could not fetch`);
      }
    });
  }

  private async checkBase(base: string, current: string): Promise<boolean> {
    const currentURL = new URL(current);
    const baseURL = new URL(base);
    return currentURL.host == baseURL.host ? false : true;
  }

  private async crawlPage(currentURL: string) {
    if (this.addPageVisit(currentURL)) {
      return this.pages;
    }
    let count = 1;
    const baseChecked = await this.checkBase(this.baseURL, currentURL);
    if (baseChecked) {
      return this.pages;
    }
    const normURL = normalizeURL(currentURL);
    if (normURL in this.pages) {
      this.pages[normURL]++;
      // console.log(normURL + ":" + this.pages[normURL]);
      return this.pages;
    } else {
      this.pages[normURL] = 1;
    }
    try {
      const pageHTML = (await this.getHTML(currentURL)) as string;
      if (!pageHTML) {
        return this.pages;
      }
      console.log(`Crawling ${currentURL}:${this.pages[normURL]}`);
      const urls = getURLsFromHTML(pageHTML, this.baseURL);
      const arrPromises = urls.map((url)=>this.crawlPage(url))
      Promise.all(arrPromises)
    } catch {
      return this.pages;
    }
   
  }

  public async crawl() {
    return await this.crawlPage(this.baseURL);
  }
}
