import { useEffect, useState, type ReactNode } from 'react'
import { links } from './data'
import { FileIcon, GithubIcon, LinkedinIcon, MailIcon, XIcon, YoutubeIcon } from './icons'
import { Out } from './parts'
import { usePopup } from './popup'
import { useTraffic } from './visitors'

/** Labelled lines with a thin rule above each. */
export const Facts = ({ children, className = '' }: { children: ReactNode; className?: string }) => <dl className={`facts ${className}`}>{children}</dl>
