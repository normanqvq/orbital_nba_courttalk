import { describe, expect, test } from "vitest"
import { mp, sortedDatesArray } from "../data/gameData"

// help change string to minutes for testing same days games
function time_to_min(time: string) {
    const parts = time.split(" ") // 7:30 PM -> 7:30
    const hm = parts[0].split(":") // 7:30 -> [7, 30]
    const hour = Number(hm[0])
    const min = Number(hm[1])
    const ampm = parts[1]

    let h = hour

    if (ampm === "PM" && hour !== 12) {
        h = hour + 12
    }

    if (ampm === "AM" && hour === 12) {
        h = 0
    }

    return h * 60 + min
}

describe("game data", () => {

    // sort times in sameday // 2024-10-03 seeddata
    test("Sorting in same day games", () => {
        const game_lst = mp["2024-10-03"]

        for (let i = 0; i < game_lst.length - 1; i++) {

            const a = time_to_min(game_lst[i].time)
            const b = time_to_min(game_lst[i + 1].time)

            expect(a <= b).toBe(true)
        }
    })

    test("Sorting dates in different days", () => {
        
        for (let i = 0; i < sortedDatesArray.length - 1; i++) {

            // use getTime to change type: str --> times
            const cur = new Date(sortedDatesArray[i]).getTime()
            const nxt = new Date(sortedDatesArray[i + 1]).getTime()

            expect(cur <= nxt).toBe(true)

        }
    })

    test("games stays in correct date", () => {
        const dates = Object.keys(mp)

        for (let i = 0; i < dates.length; i++) {
            const date = dates[i] // Analyze each day
            const game_lst = mp[date] // all games in this date

            for (let j = 0; j < game_lst.length; j++) {
                expect(game_lst[j].date).toBe(date)
            }
        }
    })

})