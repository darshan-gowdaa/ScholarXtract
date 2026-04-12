import { Helmet } from "react-helmet-async";

const AppSEO = () => {
  return (
    <Helmet>
      <title>DG | ScholarXtract - Advanced Academic Profiling</title>
      <meta name="description" content="Extract titles, authors, and citations automatically from Google Scholar profiles." />
      <meta property="og:title" content="DG | ScholarXtract" />
      <meta property="og:description" content="Automate Google Scholar Profile extraction directly into massive Excel sheets." />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="DG | ScholarXtract" />
      <script type="application/ld+json">
        {`
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "ScholarXtract",
            "description": "Extract titles, authors, and citations automatically from Google Scholar profiles.",
            "applicationCategory": "EducationalApplication",
            "operatingSystem": "All"
          }
        `}
      </script>
    </Helmet>
  );
};

export default AppSEO;
