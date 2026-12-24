export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <title>CentralStore</title>
        <meta
          name="description"
          content="Discover a wide range of products at CentralStore. Explore our collection and enjoy a simple, convenient shopping experience."
        />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
