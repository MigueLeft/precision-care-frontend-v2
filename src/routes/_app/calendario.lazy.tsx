import { createLazyFileRoute } from '@tanstack/react-router'
import { CalendarPage } from '@/features/appointments'
export const Route = createLazyFileRoute('/_app/calendario')({ component: CalendarPage })
