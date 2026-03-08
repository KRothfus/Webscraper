
export function normalizeURL(u: string){
    const url = require('node:url')
    const myURL = url.parse(u)
    let path = myURL.path.trimEnd()
    while(path.endsWith("/")){
       path = path.slice(0,-1);
    }
    const host = myURL.host
    const res = host + path
    return res
}

export function getHeadingFromHTML(html: string): string{
    if (!html || html.length == 0){
        console.error("HTML can't be empty")
    }
    const jsdom = require("jsdom")
    const {JSDOM} = jsdom;
    const dom = new JSDOM(html)
    let result = ""
    
    try{
        return dom.window.document.querySelector("h1").textContent
    } catch {
        result = dom.window.document.querySelector("h2").textContent
    }
    return result
}