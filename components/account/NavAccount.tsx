"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CircleUserRound } from "lucide-react";
import SnowCap from "@/components/SnowCap";
import { fetchProfile, type Profile } from "@/lib/pro-account";
import { setSignedIn, useSignedIn } from "@/lib/use-signed-in";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};

// the navbar remounts on every page, so the profile is kept until sign out
let pending: Promise<Profile | null> | null = null;
let known: Profile | null = null;

function useProfile(signedIn: boolean) {
  const [profile, setProfile] = useState(known);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!signedIn) {
      pending = null;
      known = null;
      return;
    }
    let cancelled = false;
    pending ??= fetchProfile();
    pending.then(
      (next) => {
        known = next;
        if (cancelled) return;
        setProfile(next);
        if (!next) setSignedIn(false);
      },
      () => {
        pending = null;
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  return {
    profile: signedIn ? profile : null,
    loading: signedIn && !profile && !failed,
  };
}

function Avatar({ profile }: { profile: Profile }) {
  const [broken, setBroken] = useState(false);

  if (profile.image && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.image}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="size-8 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="flex size-8 items-center justify-center rounded-full bg-[#FC4C01] font-runde text-sm font-semibold uppercase text-white">
      {Array.from(profile.name || profile.email)[0]}
    </span>
  );
}

const CIRCLE = "flex w-9 items-center justify-center";

const Skeleton = () => (
  <span className="size-8 animate-pulse rounded-full bg-black/10 motion-reduce:animate-none dark:bg-white/10" />
);

const Divider = ({ className }: { className?: string }) => (
  <span className={cn("h-4 w-px bg-black/10 dark:bg-white/15", className)} />
);

const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

export function NavGetPro() {
  const hydrated = useHydrated();
  const signedIn = useSignedIn();
  if (hydrated && signedIn) return null;

  return (
    <Link
      href="/pricing"
      className={cn(
        "relative flex h-[46px] items-center whitespace-nowrap rounded-full bg-[#FC4C01] px-5 font-runde text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#e64500] max-lg:px-4",
        !hydrated && "in-data-member:hidden",
      )}
    >
      <SnowCap />
      Get Pro
    </Link>
  );
}

function SignIn({ className }: { className?: string }) {
  return (
    <Link
      href="/sign-in"
      className={cn(
        className,
        "flex items-center whitespace-nowrap px-3 font-runde text-sm font-semibold max-lg:hidden",
      )}
    >
      Sign in
    </Link>
  );
}

export default function NavAccount({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const signedIn = useSignedIn();
  const { profile, loading } = useProfile(signedIn);

  // the server can't know who is visiting, so css picks one from the mark the head script left
  if (!hydrated) {
    return (
      <>
        <Divider className="max-lg:hidden in-data-member:block" />
        <SignIn className={cn(className, "in-data-member:hidden")} />
        <Link
          href="/account"
          aria-label="Account"
          className={cn(className, CIRCLE, "hidden in-data-member:flex")}
        >
          <Skeleton />
        </Link>
      </>
    );
  }

  if (!signedIn) {
    return (
      <>
        <Divider className="max-lg:hidden" />
        <SignIn className={className} />
      </>
    );
  }

  return (
    <>
      <Divider />
      <Link
        href="/account"
        aria-label="Account"
        className={cn(className, CIRCLE)}
      >
        {profile ? (
          <Avatar key={profile.image} profile={profile} />
        ) : loading ? (
          <Skeleton />
        ) : (
          <CircleUserRound aria-hidden className="size-5" />
        )}
      </Link>
    </>
  );
}
