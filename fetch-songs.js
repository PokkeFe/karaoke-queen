// const sqlite = require('node:sqlite')
// const https = require('node:https')
// const url = require('node:url')
// const { parse } = require('node-html-parser')
import sqlite from "node:sqlite"
import https from "node:https"
import url from "node:url"
import { parse as htmlParse } from "node-html-parser"

// Create a database file to store the new songs
const database = new sqlite.DatabaseSync('./db/latest')


// Pulls the main page content. Needed to get necessary parameters for all songs.
// Returns a promise resolving to the options parameter for the follow-up request
function pullCookies() {
    return new Promise((resolve, reject) => {
        https.get("https://songbookslive.com/miadorr", function(handshakeResponse) {
            let cookieSet = []
            for(let cookie of handshakeResponse.headers['set-cookie']) {
                cookieSet.push(cookie.split(";")[0])
            }
            handshakeResponse.setEncoding("utf-8")
            let body = ""
            handshakeResponse.on("data", (chunk) => {
                body += chunk
            })
            handshakeResponse.on("end", () => {
                resolve(cookieSet.join("; "))
            })
        })
    })

        /*
        const requestUrl = url.parse(url.format({
            protocol: 'https',
            hostname: "songbookslive.com",
            pathname: "ViewBook.aspx",
            query: {
                "__LASTFOCUS": "",
                "__EVENTTARGET": [
                    "cmdSearch",
                    ""
                ],
                "__VIEWSTATE": "/wEPDwUJNzcwMTE2ODgzD2QWAgIDD2QWHAIBDw8WBB4GSGVpZ2h0GwAAAAAAAF5AAQAAAB4EXyFTQgKAAWRkAgMPDxYEHwAbAAAAAAAAXkABAAAAHwECgAFkZAIFDw8WCB4ISW1hZ2VVcmwFK34vaW1hZ2VzL2J1dHRvbnMvTGlzdEFsbEVuYWJsZWRfMTUweDIwMC5wbmcfABsAAAAAAABeQAEAAAAeDU9uQ2xpZW50Q2xpY2sFZnJldHVybiBjb25maXJtKCdBcmUgeW91IHN1cmUgeW91IHdhbnQgdG8gbGlzdCB0aGUgZW50aXJlIGJvb2s/IEl0IGNvdWxkIHRha2UgYSBmZXcgc2Vjb25kcyB0byBsb2FkLicpOx8BAoABZGQCBw8PFgQfAQKACB4JRm9udF9TaXplKCoiU3lzdGVtLldlYi5VSS5XZWJDb250cm9scy5Gb250VW5pdAQzNnB0ZGQCCQ8PFgYfAgUrfi9pbWFnZXMvYnV0dG9ucy9TZWFyY2hEaXNhYmxlZF8zMDB4MjAwLnBuZx8AGwAAAAAAAF5AAQAAAB8BAoABZGQCCw8PFgIeB1Zpc2libGVoZGQCDQ8PFgYfABsAAAAAAICJQAEAAAAfAQKAAR8FZ2RkAg8PDxYCHwVnZGQCEQ8PFgIeBFRleHQFGFNvbmdzIExpc3RlZDombmJzcDsxNjg2NWRkAhMPDxYCHwYFB21pYWRvcnJkZAIVDw8WAh8GBSFodHRwczovL3Nvbmdib29rc2xpdmUuY29tL21pYWRvcnJkZAIXDw8WAh8GZWRkAhkPDxYCHwYFBTIxODAxZGQCGw8PFgIfBgUJNi8xOC8yMDI2ZGQYAQUeX19Db250cm9sc1JlcXVpcmVQb3N0QmFja0tleV9fFgQFDWNtZFNvcnRBcnRpc3QFDGNtZFNvcnRUaXRsZQUKY21kTGlzdEFsbAUJY21kU2VhcmNoPtCqBalXOhqeI1+dyxIlPypxjMo=",
                "__VIEWSTATEGENERATOR": "273BA354",
                "__EVENTARGUMENT": "",
                "__EVENTVALIDATION": "/wEdAAbfXUxLD03mO1UtxeJEqd5YkMgas0NESjrd2CDp3GgwX8TM4Vrt2x+4iLr2Sa5t/UoutANmE2P9AubDVcjpUw/qd1xMjzdrM+dZEihhagxr4qnhGzPKz20XbubmmAgaQIlJ5LOMTOPXBhOFu7raCFXd8OnUtA==",
                "cmdSortTitle.x": "75",
                "cmdSortTitle.y": "48",
                "txtSearchBox": ""
            }
        }))

        const options = {
            method: "POST",
            hostname: requestUrl.hostname,
            path: requestUrl.path,
            headers: {
                cookie: cookieSet.join("; "),
            },   
        }

        console.log(options)
        https.request(options, function(songsResponse) {
            songsResponse.setEncoding("utf-8")
            console.log(songsResponse.statusCode)
            
            let body = ""

            songsResponse.on("data", (chunk) => {
                body += chunk
            })

            songsResponse.on("end", () => {
                console.log(body)
            })
            
        }).on("error", (err) => {
            console.log(err)
        }).end()
        */
}

pullCookies()
    .then((cookies) => {
        return new Promise((resolve, reject) => {
            https.get({
                hostname: "songbookslive.com",
                pathname: "ViewBook.aspx",
                headers: {
                    cookie: cookies
                }
            }, function(incomingMessage) {
                incomingMessage.setEncoding("utf-8")
                let body = ""
                incomingMessage.on("data", (chunk) => {
                    body += chunk
                })
                incomingMessage.on("end", () => {
                    let root = htmlParse(body)
                    let aVIEWSTATE = root.querySelector("#__VIEWSTATE").attributes.value
                    let aVIEWSTATEGENERATOR = root.querySelector("#__VIEWSTATEGENERATOR").attributes.value
                    let aEVENTVALIDATION = root.querySelector("#__EVENTVALIDATION").attributes.value
                    
                    const requestUrl = url.parse(url.format({
                        protocol: 'https',
                        hostname: "songbookslive.com",
                        pathname: "ViewBook.aspx",
                        query: {
                            "__LASTFOCUS": "",
                            "__EVENTTARGET": [
                                "cmdSearch",
                                ""
                            ],
                            "__VIEWSTATE": aVIEWSTATE,
                            "__VIEWSTATEGENERATOR": aVIEWSTATEGENERATOR,
                            "__EVENTARGUMENT": "",
                            "__EVENTVALIDATION": aEVENTVALIDATION,
                            "cmdListAll.x": "35",
                            "cmdListAll.y": "86",
                            "txtSearchBox": ""
                        }
                    }))

                    const options = {
                        method: "POST",
                        hostname: requestUrl.hostname,
                        path: requestUrl.path,
                        headers: {
                            cookie: cookies,
                        },   
                    }
                    resolve(options)
                })
            }).on("error", (err) => reject(err))
        })
    })
    .then((options) => {
        return new Promise((resolve, reject) => {
            https.request(options, (incomingMessage) => {
                incomingMessage.setEncoding("utf-8")
                let body = ""
                incomingMessage.on("data", (chunk) => {
                    body += chunk
                })
                incomingMessage.on("end", () => {
                    console.log(body)
                })
            }).on("error", (err) => reject(err)).end()
        })

    })
    .catch((reason) => {
        console.error("Request stack failed.", reason)
    })