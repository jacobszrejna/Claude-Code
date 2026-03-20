import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Golden Age Society",
  description: "Η ΓΝΩΣΗ ΕΙΝΑΙ ΔΥΝΑΜΗ — A premium educational platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
