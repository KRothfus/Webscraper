import {test, expect} from 'vitest'
import { getHeadingFromHTML } from './crawl'


test("testing if <h1> has been parsed", ()=>{
    expect(getHeadingFromHTML("<h1>Hello World!</h1>")).toBe("Hello World!")
})

test("testing if <h2> has been parsed", ()=>{
    expect(getHeadingFromHTML("<h2>Hello World! 2</h2>")).toBe("Hello World! 2")
})

test("testing empty html", ()=>{
    expect(getHeadingFromHTML("")).toBe("")
})