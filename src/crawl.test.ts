import {expect, test} from "vitest";
import { normalizeURL } from "./crawl";

test("Checking normalized URL", ()=>{
    expect(normalizeURL(`https://www.boot.dev/blog/path/`)).toBe("www.boot.dev/blog/path")
})

test("Checking normalized URL //", ()=>{
    expect(normalizeURL(`https://www.boot.dev/blog/path//`)).toBe("www.boot.dev/blog/path")
})

test("Checking normalized URL no path", ()=>{
    expect(normalizeURL(`https://www.boot.dev`)).toBe("www.boot.dev")
})

test("normalizeURL protocol", () => {
  const input = "https://crawler-test.com/path";
  const actual = normalizeURL(input);
  const expected = "crawler-test.com/path";
  expect(actual).toEqual(expected);
});

test("normalizeURL slash", () => {
  const input = "https://crawler-test.com/path/";
  const actual = normalizeURL(input);
  const expected = "crawler-test.com/path";
  expect(actual).toEqual(expected);
});

test("normalizeURL capitals", () => {
  const input = "https://CRAWLER-TEST.com/path";
  const actual = normalizeURL(input);
  const expected = "crawler-test.com/path";
  expect(actual).toEqual(expected);
});

test("normalizeURL http", () => {
  const input = "http://CRAWLER-TEST.com/path";
  const actual = normalizeURL(input);
  const expected = "crawler-test.com/path";
  expect(actual).toEqual(expected);
});