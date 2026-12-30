import Image from "next/image";

const icons = {
  github: "/icons/github.svg",
  linkedin: "/icons/linkedin.svg",
  facebook: "/icons/facebook.svg",
  whatsapp: "/icons/whatsapp.svg",
  telegram: "/icons/telegram.svg",
  x: "/icons/x.svg",
};

export function SocialIcon({ name }: { name: keyof typeof icons }) {
  return (
    <Image
      src={icons[name]}
      alt=""
      width={16}
      height={16}
      className="size-4 opacity-75 dark:brightness-0 dark:invert"
    />
  );
}
