import pLimit, { LimitFunction } from "p-limit";
import {
  ExtractedPageData,
  extractPageData,
  getURLsFromHTML,
  normalizeURL,
} from "./crawl";

export class ConcurrentCrawler {
  baseURL: string;
  pages: Record<string, ExtractedPageData>;
  limit: LimitFunction;
  maxPages: number;
  shouldStop: boolean;
  allTasks: Set<Promise<void>>;
  constructor(
    baseURL: string,
    maxConcurrent: number,
    maxPages: number,
    pages: Record<string, ExtractedPageData> = {},
  ) {
    this.baseURL = baseURL;
    this.pages = pages;
    this.limit = pLimit(maxConcurrent);
    this.maxPages = maxPages;
    this.shouldStop = false;
    this.allTasks = new Set();
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (this.shouldStop) {
      return false;
    }

    if (Object.keys(this.pages).length >= this.maxPages) {
      this.shouldStop = true;
      console.log("Reached maximum number of pages to crawl.");
      return false;
    }
    if (!(normalizedURL in this.pages)) {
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

  private async crawlPage(currentURL: string): Promise<void> {
    if (this.shouldStop) {
      return;
    }
    const baseChecked = await this.checkBase(this.baseURL, currentURL);
    if (baseChecked) {
      return;
    }
    const normURL = normalizeURL(currentURL);
    if (!this.addPageVisit(normURL)) {
      return;
    }
    try {
      const pageHTML = (await this.getHTML(currentURL)) as string;
      if (!pageHTML) {
        return;
      }
      const data = extractPageData(pageHTML, currentURL);
      this.pages[normURL] = data;
      console.log(`crawling ${currentURL}:${this.pages[normURL]}`);
      // const urls = getURLsFromHTML(pageHTML, this.baseURL);
      const arrPromises = data.outgoing_links.map((url) => {
        const task = this.crawlPage(url);
        this.allTasks.add(task);
        task.finally(() => {
          this.allTasks.delete(task);
        });
        return task;
      });
      Promise.all(arrPromises);
    } catch {
      return;
    }
  }

  public async crawl() {
    const newTask = await this.crawlPage(this.baseURL);
    while (this.allTasks.size > 0) {
      await Promise.allSettled(Array.from(this.allTasks));
    }
    // console.log(this.pages);
    return this.pages;
  }
}
