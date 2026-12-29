import "./globals.css";

export const metadata = { title: "BriefReady", description: "From a vague client request to a brief you can prove" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
