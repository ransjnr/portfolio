import {ArrowUpRight,FileText,Github,GraduationCap,Linkedin,Mail,Rss} from 'lucide-react';
import type {Social} from './helpers';
const map={github:Github,linkedin:Linkedin,scholar:GraduationCap,mail:Mail,cv:FileText,rss:Rss};
export function SocialIcon({icon}:{icon:Social['icon']}){const Icon=map[icon];return <Icon aria-hidden="true" strokeWidth={1.75}/>}
export function Arrow(){return <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.75}/>}
