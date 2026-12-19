import {
  Atom,
  BarChart3,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  Cpu,
  Database,
  Feather,
  GraduationCap,
  Landmark,
  Languages,
  Megaphone,
  MessageSquareText,
  PenLine,
  ShieldCheck,
  Sigma,
} from 'lucide-react';
import type { SpecialistId } from '../shared/types';

export function SpecialistIcon({
  id,
  className = 'w-4 h-4',
}: {
  id: SpecialistId;
  className?: string;
}) {
  switch (id) {
    case 'coding':
      return <Code2 className={className} aria-hidden="true" />;
    case 'mathematics':
      return <Sigma className={className} aria-hidden="true" />;
    case 'education':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'writing':
      return <PenLine className={className} aria-hidden="true" />;
    case 'translation':
      return <Languages className={className} aria-hidden="true" />;
    case 'business':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'science':
      return <Atom className={className} aria-hidden="true" />;
    case 'data-analysis':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'ai-ml':
      return <Cpu className={className} aria-hidden="true" />;
    case 'research':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'data-engineering':
      return <Database className={className} aria-hidden="true" />;
    case 'cybersecurity':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'english-learning':
      return <MessageSquareText className={className} aria-hidden="true" />;
    case 'creative-writing':
      return <Feather className={className} aria-hidden="true" />;
    case 'finance':
      return <Landmark className={className} aria-hidden="true" />;
    case 'marketing':
      return <Megaphone className={className} aria-hidden="true" />;
    case 'general':
    default:
      return <Compass className={className} aria-hidden="true" />;
  }
}
