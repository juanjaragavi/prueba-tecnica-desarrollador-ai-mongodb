import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chat de Negocio - AI + MongoDB',
  description: 'Consulta información de negocio usando lenguaje natural',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
