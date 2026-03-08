// Detects privacy policy links on the page
export function detectPrivacyPolicy(): string | null {
  const patterns = [
    /privacy[_-]?policy/i,
    /privacy[_-]?notice/i,
    /data[_-]?protection/i,
    /cookie[_-]?policy/i,
  ];
  
  // Check all links on the page
  const links = document.querySelectorAll('a[href]');
  
  for (const link of Array.from(links)) {
    const href = link.getAttribute('href');
    const text = link.textContent?.toLowerCase() || '';
    
    if (!href) continue;
    
    // Check if link text or href matches privacy policy patterns
    for (const pattern of patterns) {
      if (pattern.test(text) || pattern.test(href)) {
        // Convert relative URLs to absolute
        return new URL(href, window.location.href).href;
      }
    }
  }
  
  // Check common footer locations
  const footer = document.querySelector('footer');
  if (footer) {
    const footerLinks = footer.querySelectorAll('a[href]');
    for (const link of Array.from(footerLinks)) {
      const text = link.textContent?.toLowerCase() || '';
      if (text.includes('privacy')) {
        const href = link.getAttribute('href');
        if (href) {
          return new URL(href, window.location.href).href;
        }
      }
    }
  }
  
  return null;
}
