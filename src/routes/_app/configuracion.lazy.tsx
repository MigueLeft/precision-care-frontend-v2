import { createLazyFileRoute } from '@tanstack/react-router'
import { WorkflowSettingsPage } from '@/features/configuration'

export const Route = createLazyFileRoute('/_app/configuracion')({ component: WorkflowSettingsPage })
