import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";

export function AuthBrand() {
  return (
    <Link href="/" className="cc-auth-brand">
      <BrandLogo size={30} />
    </Link>
  );
}
