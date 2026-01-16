import { useEffect } from 'react';

interface MetaTagsConfig {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
}

export function useMetaTags(config: MetaTagsConfig) {
  useEffect(() => {
    const originalTitle = document.title;
    const metaTags: { name?: string; property?: string; content: string; originalContent?: string }[] = [];

    if (config.title) {
      document.title = config.title;
    }

    const updateMetaTag = (selector: string, content: string) => {
      let element = document.querySelector(selector);
      if (element) {
        const originalContent = element.getAttribute('content') || '';
        metaTags.push({
          [selector.includes('property') ? 'property' : 'name']: selector.replace(/meta\[name="|meta\[property="|"\]/g, ''),
          content: originalContent,
          originalContent
        });
        element.setAttribute('content', content);
      }
    };

    if (config.description) {
      updateMetaTag('meta[name="description"]', config.description);
    }

    if (config.ogTitle) {
      updateMetaTag('meta[property="og:title"]', config.ogTitle);
    }

    if (config.ogDescription) {
      updateMetaTag('meta[property="og:description"]', config.ogDescription);
    }

    if (config.ogImage) {
      updateMetaTag('meta[property="og:image"]', config.ogImage);
    }

    if (config.twitterTitle) {
      updateMetaTag('meta[name="twitter:title"]', config.twitterTitle);
    }

    if (config.twitterDescription) {
      updateMetaTag('meta[name="twitter:description"]', config.twitterDescription);
    }

    if (config.twitterImage) {
      updateMetaTag('meta[name="twitter:image"]', config.twitterImage);
    }

    return () => {
      document.title = originalTitle;

      metaTags.forEach(({ name, property, originalContent }) => {
        const selector = name
          ? `meta[name="${name}"]`
          : `meta[property="${property}"]`;
        const element = document.querySelector(selector);
        if (element && originalContent) {
          element.setAttribute('content', originalContent);
        }
      });
    };
  }, [config.title, config.description, config.ogTitle, config.ogDescription, config.ogImage, config.twitterTitle, config.twitterDescription, config.twitterImage]);
}
