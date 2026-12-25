type Friend = {
  name: string;
  href: string;
  icon?: string;
  hidden?: boolean;
};

export const FRIENDS: Friend[] = [
  {
    name: "Meadows",
    href: "https://trymeadows.site/?utm_source=rareui&utm_medium=referral&utm_campaign=friends",
    icon: "/logos/friends/meadows.png",
  },
  {
    name: "MotionVideo",
    href: "https://motionvideo.xyz/?utm_source=rareui&utm_medium=referral&utm_campaign=friends",
    hidden: true,
  },
];
