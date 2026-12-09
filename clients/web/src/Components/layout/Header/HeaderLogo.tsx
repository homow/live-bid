import Image from "next/image";
import {Separator} from "@/Components/Ui/separator";
import {Span} from "@/Components/Ui/typography/typography";

const Logo = () => (
  <Image
    priority
    width={32}
    height={32}
    src="/mascot/logo.png"
    alt="Live Bid mascot"
    className="rounded-full object-cover"
  />
);

const HeaderLogo = () => {
  return (
    <div className="flex items-center gap-3">
      <Logo/>
      <Separator orientation="vertical" className="h-5 bg-slate-700"/>
      <Span className="text-indigo-400">Live Bid</Span>
    </div>
  );
};

export default HeaderLogo;
