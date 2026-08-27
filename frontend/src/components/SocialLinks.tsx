const LINKS = [
  { href: "https://www.facebook.com/profile.php?id=61590547432666", label: "Facebook", icon: <FacebookIcon /> },
  { href: "https://www.instagram.com/tech_hermanos_org/", label: "Instagram", icon: <InstagramIcon /> },
  { href: "https://www.linkedin.com/company/techermanos", label: "LinkedIn", icon: <LinkedInIcon /> },
];

export default function SocialLinks() {
  return (
    <div className="flex items-center justify-center gap-4">
      {LINKS.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.label}
          className="text-muted hover:text-cobalt transition-colors"
        >
          {link.icon}
        </a>
      ))}
    </div>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M15 8.5h-2a1 1 0 0 0-1 1V11h3l-.4 3H12v6.5h-3V14H7v-3h2V9.3C9 7 10.6 5.5 13 5.5h2v3z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="4" y="4" width="16" height="16" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.2" cy="7.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="8.3" cy="8.3" r="1" fill="currentColor" stroke="none" />
      <path d="M8.3 10.8v5.4" />
      <path d="M12 16.2v-3.2c0-1.3.9-2.2 2.1-2.2s2.1.9 2.1 2.2v3.2" />
      <path d="M12 10.8v5.4" />
    </svg>
  );
}
