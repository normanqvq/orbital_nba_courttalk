import { useRatings } from "../hooks/useRatings"
import type { player_ratings } from "../types"

import { vi } from "vitest"

const mock_eq = vi.hoisted(() => vi.fn())
const mock_get_user = vi.hoisted(() => vi.fn())
const mock_upsert = vi.hoisted(() => vi.fn())

