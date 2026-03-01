import './globals.css';

export const metadata = {
  title: 'WebBuilder AI',
  description: 'AI-powered website builder using Claude',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
