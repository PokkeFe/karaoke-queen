import Nightmare from "nightmare";
const nightmare = new Nightmare({ "show": false})

nightmare.goto("https://songbookslive.com/miadorr")
    .wait("input#cmdSortArtist")
    .click("input#cmdSortArtist")
    .wait('#tableBook')
    .evaluate(() => {
        let data = []
        let key = ""
        document.querySelectorAll("#tableBook td").forEach(entry => {
            let e = entry.children[0]
            if(e.tagName == "B") {
                key = e.textContent.trim()
            } else {
                data.push([key, e.textContent.trim()]);
            }
        })
        return data
    })
    .end((value) => {
        console.log((value))
        console.log(value[value.length-1])
    })