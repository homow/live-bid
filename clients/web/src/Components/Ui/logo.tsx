import Image from "next/image";

const Logo = () => (
  <Image
    priority
    width={32}
    height={32}
    sizes="32px"
    alt="Live Bid Logo"
    src="/mascot/logo.png"
    className="h-8 w-8 object-contain"
  />
);

export default Logo;
