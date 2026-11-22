import Image from "next/image";
import Link from "@/components/localized-link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link className={`logo${light ? " logo--light" : ""}`} href="/">
      <Image
        src="/strefa29-crest.png"
        alt="Paintball Strefa 29"
        width={900}
        height={900}
        sizes="72px"
        loading="eager"
      />
    </Link>
  );
}
