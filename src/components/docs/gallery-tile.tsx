import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { RegisteredComponent } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { LazyDemoStage } from "@/components/docs/lazy-demo-stage";
import { SiteLink } from "@/components/shell/site-link";

export function GalleryTile({
  entry, href, action,
}: {
  entry: RegisteredComponent;
  href: string;
  action?: ReactNode;
}) {
  const { locale } = useApp();
  const { meta } = entry;

  return (
    <div className="cuekit-exhibit-frame group relative flex min-w-0 flex-col gap-3 rounded-[35px] p-2 transition-colors hover:border-foreground/25 motion-reduce:transition-none sm:rounded-[39px]">
      <div className="cuekit-exhibit-stage cuekit-stage-grid flex h-[320px] items-center justify-center overflow-hidden rounded-[26px] p-2 sm:rounded-[30px] sm:p-3">
        <div inert aria-hidden="true" className="pointer-events-none flex w-full items-center justify-center">
          <LazyDemoStage entry={entry} compact locale={locale} />
        </div>
      </div>
      <div className="px-2 pb-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-medium tracking-tight text-foreground">
            <SiteLink
              href={href}
              className="outline-none before:absolute before:inset-0 before:z-[2] before:rounded-[35px] focus-visible:before:outline-2 focus-visible:before:outline-offset-4 focus-visible:before:outline-ring sm:before:rounded-[39px]"
            >
              {meta.name[locale]}
            </SiteLink>
          </h3>
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </div>
        <p className="mt-1 line-clamp-2 text-[13.5px] leading-relaxed text-muted-foreground">
          {meta.description[locale]}
        </p>
      </div>
      {action && <div className="absolute right-4 top-4 z-10">{action}</div>}
    </div>
  );
}
