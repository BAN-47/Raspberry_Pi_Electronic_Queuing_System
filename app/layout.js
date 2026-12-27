import "./globals.css";

export const metadata = {
  title: "CTU Naga | Queue Portal",
  description: "Sign in to the CTU Naga electronic queuing system.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
