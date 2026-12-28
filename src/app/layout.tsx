import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <title>CentralStore</title>
        <meta
          name="description"
          content="Discover a smarter shopping experience with CentralStore. Browse products, manage your cart, and enjoy a seamless checkout with simulated Credit Card and PIX payments."
        />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
