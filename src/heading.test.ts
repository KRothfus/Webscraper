import {test, expect} from 'vitest'
import { extractPageData, getHeadingFromHTML, getURLsFromHTML } from './crawl'


test("testing if <h1> has been parsed", ()=>{
    expect(getHeadingFromHTML("<h1>Hello World!</h1>")).toBe("Hello World!")
})

test("testing if <h2> has been parsed", ()=>{
    expect(getHeadingFromHTML("<h2>Hello World! 2</h2>")).toBe("Hello World! 2")
})

test("testing empty html", ()=>{
    expect(getHeadingFromHTML("")).toBe("")
})

test("getURLsFromHTML absolute", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `<html><body><a href="/path/one"><span>Boot.dev</span></a></body></html>`;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/path/one"];

  expect(actual).toEqual(expected);
});

test("extractPageData basic", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://crawler-test.com",
    heading: "Test Title",
    first_paragraph: "This is the first paragraph.",
    outgoing_links: ["https://crawler-test.com/link1"],
    image_urls: ["https://crawler-test.com/image1.jpg"],
  };

  expect(actual).toEqual(expected);
});