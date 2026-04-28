export function SiteFooter() {
  return (
    <footer className="border-t border-border/40 mt-24">
      <div className="container mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>
          Built by{" "}
          <a
            href="https://algoatech.com"
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:underline"
          >
            Algoa Tech
          </a>
        </p>
        <p>© {new Date().getFullYear()} Algoa Lead System. All rights reserved.</p>
      </div>
    </footer>
  );
}
