// Tool icons for the project folders. Each needs a unique label, plus either
// `node` (any React element) or `src` (an image URL).
import { FaSignature } from 'react-icons/fa6'
import { SiFigma, SiHotjar } from 'react-icons/si'

export const DEFAULT_ICONS = [
  { label: 'Figma', background: '#262626', color: '#ffffff', node: <SiFigma /> },
  { label: 'Higgsfield', background: '#d4ff32', color: '#111111', node: <FaSignature /> },
  { label: 'Hotjar', background: '#ff4a14', color: '#ffffff', node: <SiHotjar /> },
  // react-icons has no After Effects logo.
  { label: 'After Effects', background: '#14106b', color: '#b3a8ff', node: 'Ae' },
]
