"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useTransition,
  type ComponentProps,
} from "react";
import {
  AboutSkeleton,
  ArticleSkeleton,
  BlogSkeleton,
  ContactSkeleton,
  HomeSkeleton,
  ProjectsSkeleton,
} from "./loading-skeletons";

type NavigationState = {
  pending: boolean;
  destination: string;
  navigate: (href: string) => void;
};

const NavigationContext = createContext<NavigationState | null>(null);

export function NavigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [destination, setDestination] = useState("");
  const [pending, startTransition] = useTransition();
  const navigate = useCallback(
    (href: string) => {
      if (href === pathname && !pending) return;
      setDestination(href);
      startTransition(() => router.push(href));
    },
    [pathname, pending, router],
  );
  const value = useMemo(
    () => ({ pending, destination, navigate }),
    [pending, destination, navigate],
  );
  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

export function NavigationLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
}) {
  const navigation = useContext(NavigationContext);
  return (
    <Link
      {...props}
      href={href}
      aria-busy={
        navigation?.pending && navigation.destination === href
          ? true
          : undefined
      }
      onNavigate={(event) => {
        if (!navigation) return;
        event.preventDefault();
        navigation.navigate(href);
      }}
    />
  );
}

export function NavigationContent({ children }: { children: React.ReactNode }) {
  const navigation = useContext(NavigationContext);
  if (!navigation?.pending) return children;
  const destination = navigation.destination.split(/[?#]/)[0];
  if (destination === "/about") return <AboutSkeleton />;
  if (destination === "/projects") return <ProjectsSkeleton />;
  if (destination === "/contact") return <ContactSkeleton />;
  if (destination === "/blog") return <BlogSkeleton />;
  if (destination.startsWith("/blog/")) return <ArticleSkeleton />;
  return <HomeSkeleton />;
}
