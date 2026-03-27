import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'

interface SortIconProps {
  isSorted: boolean
  isAscending: boolean
}

export default function SortIcon({ isSorted, isAscending }: Readonly<SortIconProps>) {
  if (!isSorted) return <ChevronsUpDown size={14} className="opacity-40" />
  return isAscending ? <ChevronUp size={14} /> : <ChevronDown size={14} />
}
