// Force all admin routes to be client-side rendered
export const dynamic = "force-dynamic";
export const ssr = false;
export const fetchCache = "force-no-store";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
