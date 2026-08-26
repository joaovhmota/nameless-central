import type { Metadata } from "next";
import "./styles/globals.css";
import SystemLayout from "./components/SystemLayout";

export const metadata: Metadata = {
  title: "Nameless Central",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SystemLayout>
          {children}
        </SystemLayout>
      </body>
    </html>
  );
}
