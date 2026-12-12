import Icon, { type IconName } from "./Icon";

export default function StatCard({
  label,
  value,
  tone = "blue",
  icon
}: {
  label: string;
  value: string | number;
  tone?: "blue" | "green" | "orange" | "red";
  icon?: IconName;
}) {
  const color = {
    blue: "text-primary",
    green: "text-primary",
    orange: "text-accentDeep",
    red: "text-error"
  }[tone];
  return (
    <div className="rounded-[22px] border border-line bg-surface p-4 shadow-card">
      <div className={`flex items-center gap-1.5 font-display text-2xl font-extrabold ${color}`}>
        {icon && <Icon name={icon} size={18} />}
        {value}
      </div>
      <div className="mt-0.5 text-sm font-bold text-muted">{label}</div>
    </div>
  );
}
