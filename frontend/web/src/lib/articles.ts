export type Article = {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  img: string;
  hero: string;
  blurb: string;
  isNew?: boolean;
};

export const ARTICLES: Article[] = [
  {
    slug: "beyond-black-and-white",
    title: "Beyond Black and White: Getting Creative with Colours",
    category: "Colour Guide",
    readTime: "5 min read",
    img: "/assets/images/blog/blog-card-06.webp",
    hero: "/assets/images/blog/beyond-black-and-white-hero.png",
    blurb: "Step outside your usual colour choices and discover unexpected combinations worth experimenting with.",
    isNew: true,
  },
  {
    slug: "from-inspiration-to-outfit",
    title: "From Inspiration to Outfit: Bringing Your Ideas to Life",
    category: "Style & Trends",
    readTime: "4 min read",
    img: "/assets/images/blog/blog-card-05.webp",
    hero: "/assets/images/blog/from-inspiration-to-outfit-hero.png",
    blurb: "Turn the outfits you imagine into something tangible through thoughtful styling and creative combinations.",
    isNew: true,
  },
  {
    slug: "its-all-in-the-details",
    title: "It's All in the Details: How Accessories Complete an Outfit",
    category: "Style & Trends",
    readTime: "4 min read",
    img: "/assets/images/blog/blog-card-04.webp",
    hero: "/assets/images/blog/its-all-in-the-details-hero.png",
    blurb: "From shoes to bags and jewellery, discover how the little details can transform your overall look.",
  },
  {
    slug: "the-art-of-colour-coordination",
    title: "The Art of Colour Coordination: Making Every Shade Count",
    category: "Colour combination",
    readTime: "5 min read",
    img: "/assets/images/blog/blog-card-03.webp",
    hero: "/assets/images/blog/the-art-of-colour-coordination-hero.png",
    blurb: "Learn how to combine colours, create visual balance and bring your outfits together effortlessly.",
  },
  {
    slug: "rethinking-traditional-fashion",
    title: "Rethinking Traditional Fashion: Old Styles, New Expressions",
    category: "Traditional wear",
    readTime: "4 min read",
    img: "/assets/images/blog/blog-card-02.webp",
    hero: "/assets/images/blog/rethinking-traditional-fashion-hero.png",
    blurb: "Explore how traditional fabrics, colours and silhouettes can inspire fresh and contemporary looks.",
  },
  {
    slug: "finding-your-personal-style",
    title: "Finding Your Personal Style: Where Do You Begin?",
    category: "Style & Trends",
    readTime: "3 min read",
    img: "/assets/images/blog/blog-card-01.webp",
    hero: "/assets/images/blog/finding-your-personal-style-hero.png",
    blurb: "Discover how to explore your preferences, experiment with different looks and build a wardrobe that feels like you.",
  },
];

export const CATEGORIES = Array.from(new Set(ARTICLES.map((a) => a.category)));

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
