import "./globals.css";

export const metadata = {
  title: "Addicted to Sugar | Hyderabad",
  description: "Discover FruChoco, brownies, jar cakes, cookies and shakes for local delivery or pickup in Hyderabad.",
  icons: { icon: "/brand.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
