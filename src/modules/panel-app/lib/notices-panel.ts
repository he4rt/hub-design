import { createStore } from '@/lib/store'

/** Whether the Avisos panel is open; any nav item or page can open it. */
export const noticesPanel = createStore({ open: false })
