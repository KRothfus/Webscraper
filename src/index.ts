import { crawlPage, crawlSiteAsync, getHTML } from "./crawl";

async function main() {
  const args = process.argv;
  const len = 3;
  if (args.length < len) {
    console.error("not enough arguments");
    process.exit(1);
  }
  if (args.length > 3) {
    console.error("too many arguments");
    process.exit(1);
  }
  if (args.length == 3) {
    console.log(`Crawler is starting at ${args[0]}`);
    const url = args[len - 1];
    return await crawlSiteAsync(url)
  }
  
}

main();
