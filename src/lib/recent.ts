import { useEffect } from 'react'
import { pushRecent } from './store'
export const useRecentViz = (id: string, title: string, to: string) => { useEffect(() => { pushRecent({ id, title, to }) }, [id, title, to]) }
