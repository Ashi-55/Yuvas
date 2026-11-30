import { useEffect, useState } from 'react'
export const useLoadingAdmin = (ms = 500) => { const [l, setL] = useState(true); useEffect(() => { const t = setTimeout(() => setL(false), ms); return () => clearTimeout(t) }, [ms]); return l }
