import './globals.css';
import RegisterSW from '@/components/RegisterSW';

export const metadata = {
  title: 'Bansal Metal House — Delegation',
  description: 'Task and approval delegation between Anshu Bansal and the EA',
  themeColor: '#1B1E21',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
