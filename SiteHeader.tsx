import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/40">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-md bg-primary/15 border border-primary/40 flex items-center justify-center group-hover:glow-primary transition">
            <span className="text-primary font-black text-sm">A</span>
          </div>
          <span className="font-extrabold tracking-tight text-base">
            ALGOA<span className="text-primary">TECH</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-foreground" }} className="hover:text-foreground transition">Home</Link>
          <Link to="/services" activeProps={{ className: "text-foreground" }} className="hover:text-foreground transition">Services</Link>
          <Link to="/portfolio" activeProps={{ className: "text-foreground" }} className="hover:text-foreground transition">Portfolio</Link>
          <Link to="/ai-tools" activeProps={{ className: "text-foreground" }} className="hover:text-foreground transition">AI Tools</Link>
          <Link to="/app" activeProps={{ className: "text-primary" }} className="hover:text-primary transition">Algoa Lead System</Link>
        </nav>
        <Link
          to="/login"
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition shadow-[0_0_30px_oklch(0.86_0.24_142_/_0.35)]"
        >
          Client Login
        </Link>
      </div>
    </header>
  );
}
