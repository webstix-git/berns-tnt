export const metadata = {
  title: "Bern's TNT Bar & Grill | Food, Drinks & Fun in Rockford, IL",
  description:
    "Bern's TNT is a friendly bar and grill at 2327 Kishwaukee St. in Rockford, IL. Wings, burgers, grinders, cold drinks, gaming, bingo, karaoke and DJ nights.",
  icons: {
    icon: "/favicon.webp",
  },
  openGraph: {
    type: "website",
    title: "Bern's TNT Bar & Grill | Rockford, IL",
    description:
      "Bern's TNT is a friendly bar and grill at 2327 Kishwaukee St. in Rockford, IL. Wings, burgers, grinders, cold drinks, gaming, bingo, karaoke and DJ nights.",
  },
};

export const viewport = {
  themeColor: "#c4121f",
};

const jsonLd = '{"@context": "https://schema.org", "@type": ["BarOrPub", "Restaurant"], "name": "Bern\'s TNT", "description": "Bern\'s TNT is a friendly bar and grill at 2327 Kishwaukee St. in Rockford, IL. Wings, burgers, grinders, cold drinks, gaming, bingo, karaoke and DJ nights.", "telephone": "+17794231808", "email": "tntsrockford@gmail.com", "address": {"@type": "PostalAddress", "streetAddress": "2327 Kishwaukee St.", "addressLocality": "Rockford", "addressRegion": "IL", "postalCode": "61104", "addressCountry": "US"}, "areaServed": "Rockford, IL", "sameAs": ["https://www.facebook.com/TNTsRockford/", "https://www.yelp.com/biz/tnts-rockford"], "potentialAction": {"@type": "OrderAction", "target": "https://www.clover.com/online-ordering/tnt-bar--grill-rockford"}, "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], "opens": "07:00", "closes": "02:00"}, {"@type": "OpeningHoursSpecification", "dayOfWeek": "Sunday", "opens": "09:00", "closes": "02:00"}]}';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Oswald:wght@500;600;700&family=Pacifico&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
