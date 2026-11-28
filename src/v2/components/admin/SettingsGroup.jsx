// one titled block of the admin, like a group in the workspace settings
export default function SettingsGroup({ title, description, action, children }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-4 pb-1">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}