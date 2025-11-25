"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          // Base toast background + text
          "--normal-bg": "#1A1F2E",                 // brand-secondary
          "--normal-text": "#FFFFFF",               // white
          "--normal-border": "#FFB800",             // brand-accent
          "--border-radius": "10px",

          // SUCCESS Toast (green replaced with LuxeRide gold theme)
          "--success-bg": "#0C0F1A",                // brand-primary
          "--success-border": "#FFB800",            // gold
          "--success-text": "#FFB800",

          // ERROR Toast
          "--error-bg": "rgba(120, 0, 0, 0.35)",
          "--error-border": "#ff4d4f",
          "--error-text": "#ffb3b3",

          // WARNING Toast
          "--warning-bg": "rgba(255, 187, 51, 0.15)",
          "--warning-border": "#FFB800",
          "--warning-text": "#FFB800",

          // INFO Toast
          "--info-bg": "rgba(60, 120, 255, 0.15)",
          "--info-border": "#60A5FA",
          "--info-text": "#60A5FA",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
