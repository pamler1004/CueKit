import type { ComponentProps } from "react";
import { useApp } from "@/context/app-context";

export function SiteLink({ href, onClick, ...props }: ComponentProps<"a"> & { href: string }) {
  const { navigate } = useApp();
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey
        ) return;
        event.preventDefault();
        navigate(href);
      }}
    />
  );
}
