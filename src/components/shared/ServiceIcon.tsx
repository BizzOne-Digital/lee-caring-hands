import { BedDouble, Pill, UtensilsCrossed, Users, House, Heart, ShieldCheck, HeartHandshake, Sparkles, Car, MoonStar, Footprints, type LucideIcon } from "lucide-react";

const map: Record<string, LucideIcon> = {
  bed: BedDouble,
  pill: Pill,
  utensils: UtensilsCrossed,
  users: Users,
  home: House,
  heart: Heart,
  shield: ShieldCheck,
  "hand-heart": HeartHandshake,
  sparkles: Sparkles,
  car: Car,
  moon: MoonStar,
  footprints: Footprints,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = map[name] ?? Heart;
  return <Icon aria-hidden className={className} strokeWidth={1.75} />;
}
