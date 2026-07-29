import Image from 'next/image';

export function TellgenceLogo({ className = 'h-8 w-auto' }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt="Tellgence"
      width={240}
      height={60}
      className={className}
      priority
    />
  );
}
