import {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  ShieldPlus,
  Stethoscope,
  Flower2,
  Activity,
  Hospital,
} from 'lucide-react';

const ICON_MAP = {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  ShieldPlus,
  Stethoscope,
  Flower2,
  Activity,
  Hospital,
};

export default function DepartmentIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Hospital;
  return <Icon className={className} />;
}
