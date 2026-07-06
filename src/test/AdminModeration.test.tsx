import AdminModeration from "../pages/AdminModeration"
import type { reports } from "../types"

import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"


const mock_reports = vi.hoisted(() => ({
    data: [] as reports[],
    resolve: vi.fn(),
    dismiss: vi.fn()
}))

vi.mock("../hooks/useReports", () => ({
    useReports: () => ({
        reports: mock_reports.data,
        loading: false,
        error: null,
        resolve_report: mock_reports.resolve,
        dismiss_report: mock_reports.dismiss
    })
}))


// fake reported post
vi.mock("../lib/supabase", () => ({
    default: {
        from: () => ({
            select: () => ({
                in: async () => ({
                    data: [{
                        id: "post1",
                        title: "Jayson He deceives others emotionally",
                        author_name: "Jason"
                    }],
                    error: null
                })
            })
        })
    }
}))


const fake_reports = [
    {
        id: "report1",
        target_type: "post",
        target_id: "post1",
        reason: "spam",
        status: "pending",
        created_at: "2026-07-01",
        details: "this is spam",
        reporter: { username: "user1" }
    },
    {
        id: "report2",
        target_type: "post",
        target_id: "post2",
        reason: "abuse",
        status: "resolved",
        created_at: "2026-07-01",
        reporter: { username: "user2" }
    },
    {
        id: "report3",
        target_type: "post",
        target_id: "post3",
        reason: "other",
        status: "dismissed",
        created_at: "2026-07-01",
        reporter: { username: "user3" }
    }
] as reports[]


describe("AdminModeration", () => {
    beforeEach(() => {
        mock_reports.data = fake_reports
        mock_reports.resolve.mockReset()
        mock_reports.dismiss.mockReset()
    })

    // tabs expansion 

    test("expand for detail", async () => {
        render(<AdminModeration />)

        fireEvent.click(await screen.findByText('"Jayson He deceives others emotionally"'))

        expect(screen.getByText("@Jason")).toBeInTheDocument()

        expect(screen.getByText("this is spam")).toBeInTheDocument()
    })

    // click check remove
    test("remove", async () => {
        render(<AdminModeration />)

        fireEvent.click(await screen.findByText('"Jayson He deceives others emotionally"'))

        fireEvent.click(screen.getByRole("button", { name: /Remove Content/ }))

        expect(mock_reports.resolve).toHaveBeenCalledWith(
            "report1", "post", "post1" // report ID/type/content's id
        )
    })

    // dismiss part
    test("dismiss", async () => {
        render(<AdminModeration />)

        fireEvent.click(await screen.findByText('"Jayson He deceives others emotionally"'))

        fireEvent.click(screen.getByRole("button", { name: "Dismiss" }))

        expect(mock_reports.dismiss).toHaveBeenCalledWith("report1")
    })
})
