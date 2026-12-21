import { AlertTriangle, CheckCircle, AlertCircle, Info, Icon as IconType } from 'react-feather'

export type ToastType = 'success' | 'info' | 'warning' | 'critical'

export type ToastIconDescriptor = {
  icon: IconType
  ariaLabel: string
}

export const ToastIcon: { [key in ToastType]: ToastIconDescriptor } = {
  success: {
    icon: CheckCircle,
    ariaLabel: 'Check circle icon',
  },
  info: {
    icon: Info,
    ariaLabel: 'Info circle icon',
  },
  warning: {
    icon: AlertTriangle,
    ariaLabel: 'Warning triangle icon',
  },
  critical: {
    icon: AlertCircle,
    ariaLabel: 'Info critical circle icon',
  },
}
