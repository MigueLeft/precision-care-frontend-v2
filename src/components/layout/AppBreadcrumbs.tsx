import { Breadcrumbs, Typography } from '@mui/material'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import { Link } from '@tanstack/react-router'
import type { Breadcrumb } from '@/hooks/useBreadcrumbs'

export function AppBreadcrumbs({ items }: { items: Breadcrumb[] }) {
  return <Breadcrumbs aria-label="Ruta de navegación" separator={<NavigateNextIcon sx={{ fontSize: 18 }} />}
    sx={{ minWidth: 0, '& .MuiBreadcrumbs-ol': { rowGap: 1 }, '& .MuiBreadcrumbs-separator': { mx: 1.5 }, '& .MuiBreadcrumbs-li': { minWidth: 0, overflowWrap: 'anywhere' } }}>
    {items.map((crumb, index) => crumb.link ? <Link key={index} {...crumb.link} style={{ textDecoration: 'none' }}>
      <Typography component="span" sx={{ color: 'primary.main', fontSize: 14, '&:hover': { textDecoration: 'underline' } }}>{crumb.label}</Typography>
    </Link> : <Typography key={index} component="span" aria-current={index === items.length - 1 ? 'page' : undefined} sx={{ fontSize: 14, fontWeight: 600, color: 'text.primary' }}>{crumb.label}</Typography>)}
  </Breadcrumbs>
}
