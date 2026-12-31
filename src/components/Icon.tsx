import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  CircleHelp,
  ClipboardList,
  CodeXml,
  Cpu,
  FileText,
  Image as ImageIcon,
  Lightbulb,
  Mail,
  MapPin,
  MessageSquareQuote,
  Phone,
  Plus,
  Settings,
  ShieldCheck,
  Sun,
  Upload,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { IconName } from '@/lib/types';

/** Lucide icons (lucide.dev), mapped to the names used in content and components. */
const ICONS: Record<IconName, LucideIcon> = {
  bolt: Zap,
  chip: Cpu,
  code: CodeXml,
  sun: Sun,
  gear: Settings,
  scope: Activity,
  shield: ShieldCheck,
  award: Award,
  pin: MapPin,
  mail: Mail,
  phone: Phone,
  calendar: CalendarDays,
  idea: Lightbulb,
  file: FileText,
  upload: Upload,
  image: ImageIcon,
  quote: MessageSquareQuote,
  workflow: Workflow,
  help: CircleHelp,
  clipboard: ClipboardList,
  check: Check,
  arrow: ArrowRight,
  'arrow-left': ArrowLeft,
  plus: Plus,
};

export function Icon({ name, className, title }: { name: IconName; className?: string; title?: string }) {
  const Svg = ICONS[name];
  return (
    <Svg
      className={className}
      strokeWidth={name === 'check' ? 2.5 : 1.75}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      role={title ? 'img' : undefined}
    />
  );
}
