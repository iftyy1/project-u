import Link from "next/link";

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "#",
    iconUrl: "https://cdn.simpleicons.org/facebook/475569",
  },
  {
    label: "Instagram",
    href: "#",
    iconUrl: "https://cdn.simpleicons.org/instagram/475569",
  },
  {
    label: "WhatsApp",
    href: "#",
    iconUrl: "https://cdn.simpleicons.org/whatsapp/475569",
  },
];

export function LandingFooter() {
  return (
    <footer className="relative z-10 bg-transparent px-4 pb-12 pt-14 text-slate-900 sm:px-6 sm:pb-14 sm:pt-16 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-sky-100 pb-8 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-600">Find us on:</p>
          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((social) => {
              return (
                <Link
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="rounded-full border border-sky-200 bg-white p-2 text-slate-600 transition-colors hover:border-sky-400 hover:text-sky-700"
                >
                  <img
                    src={social.iconUrl}
                    alt={social.label}
                    className="h-4 w-4"
                  />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="font-heading text-lg text-slate-900">Company</p>
            <div className="space-y-2 text-sm text-slate-600">
              <Link href="#" className="block hover:text-sky-700">
                About us
              </Link>
              <Link href="#" className="block hover:text-sky-700">
                Product Demo
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-heading text-lg text-slate-900">Support</p>
            <div className="space-y-2 text-sm text-slate-600">
              <Link href="#" className="block hover:text-sky-700">
                Contact Us
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-heading text-lg text-slate-900">Legal</p>
            <div className="space-y-2 text-sm text-slate-600">
              <Link href="#" className="block hover:text-sky-700">
                Privacy Policy
              </Link>
              <Link href="#" className="block hover:text-sky-700">
                Terms of Use
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-heading text-lg text-slate-900">CampusEats</p>
            <p className="text-sm leading-relaxed text-slate-600">
              CampusEats helps students discover homemade meals, pre-order in
              minutes, and pick up food quickly across campus.
            </p>
          </div>
        </div>

        <div className="border-t border-sky-100 pt-7">
          <p className="font-heading text-[52px] leading-none tracking-tight text-sky-600 sm:text-[84px] lg:text-[140px]">
            CampusEats
          </p>
        </div>
      </div>
    </footer>
  );
}
