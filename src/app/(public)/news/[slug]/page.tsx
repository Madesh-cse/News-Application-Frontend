import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, Clock3, ExternalLink, Eye, Globe2, type LucideIcon } from "lucide-react";
import { Playfair_Display, Source_Serif_4, Libre_Franklin } from "next/font/google";
import { getArticleBySlug, getTrendingArticles, getArticlesByFilters } from "@/services/article.service";
import type { Article } from "@/types/article.types";
import ArticleAccess from "@/components/news/ArticleAccess";
import ReadingHistoryTracker from "@/components/reading-history/ReadingHistoryTracker";
import AINewsPanel from "@/components/ai/AINewsPanel";

export const instant = false;

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700", "900"], style: ["normal", "italic"], variable: "--font-headline", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body", display: "swap" });
const libreFranklin = Libre_Franklin({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-label", display: "swap" });

const fHeadline = "font-[family-name:var(--font-headline)]";
const fLabel = "font-[family-name:var(--font-label)]";
const fBody = "font-[family-name:var(--font-body)]";

const kickerClass = `${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#C62828]`;
const sectionTitleClass = `${fHeadline} mt-2 text-2xl font-bold text-[#14243A] sm:text-3xl`;
const dropCapClass = "first-letter:float-left first-letter:mr-4 first-letter:mt-2 first-letter:font-(family-name:--font-headline) first-letter:text-[5.5rem] first-letter:font-black first-letter:leading-[0.75] first-letter:text-[#C62828]";
const headlineHover = "decoration-[#C62828] underline-offset-4 group-hover:underline";
const cardClass = "border border-[#E2E1D9] bg-white p-6 shadow-[0_18px_50px_rgba(20,36,58,0.05)]";

const WORDS_PER_MINUTE = 200;
const MOST_READ_LIMIT = 5;
const RELATED_LIMIT = 3;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

type AdSize = "skyscraper" | "rectangle" | "banner";

interface AdConfig {
  image?: string;
  href?: string;
  alt?: string;
}

const ADS: Record<AdSize, AdConfig> = {
  skyscraper: {},
  rectangle: {},
  banner: {},
};

const AD_BOX: Record<AdSize, string> = {
  skyscraper: "h-[600px] w-[160px]",
  rectangle: "h-[250px] w-[300px]",
  banner: "h-[90px] w-full max-w-[728px]",
};

const formatArticleDate = (date: string | null) => {
  if (!date) return "Recently published";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently published";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(parsed);
};

const cleanArticleText = (text: string | null | undefined): string => (text ? text.replace(/\s*\[\+?\d+\s+chars?\]\s*$/i, "").trim() : "");
const getReadingTime = (text: string): number => Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));
const getParagraphs = (text: string): string[] => text.split(/\n+/).map((paragraph) => paragraph.trim()).filter(Boolean);
const articleHref = (article: Article) => `/news/${article.slug}`;

function Wordmark({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`${fHeadline} font-black tracking-tight ${light ? "text-white" : "text-[#14243A]"} ${className}`}>
      THE DAILY<span className={light ? "text-[#D84A4A]" : "text-[#C62828]"}> CHRONICLE</span>
    </span>
  );
}

function DoubleRule({ light = false }: { light?: boolean }) {
  const color = light ? "bg-white/30" : "bg-[#14243A]";
  return (
    <div className="space-y-0.75">
      <div className={`h-0.5 ${color}`} />
      <div className={`h-px ${color}`} />
    </div>
  );
}

function EditorialDivider() {
  return (
    <div className="flex items-center justify-center gap-3 pt-4 text-[#C62828]">
      <span className="h-px w-10 bg-[#DCD9D1]" />
      <span aria-hidden="true">&#9632;</span>
      <span className="h-px w-10 bg-[#DCD9D1]" />
    </div>
  );
}

function SectionIntro({ label, title, note, className = "" }: { label: string; title: string; note?: string; className?: string }) {
  return (
    <div className={className}>
      <p className={kickerClass}>{label}</p>
      <h2 className={sectionTitleClass}>{title}</h2>
      {note && <p className={`${fBody} mt-2 text-sm italic text-[#737B87]`}>{note}</p>}
    </div>
  );
}

function SidebarHeading({ title }: { title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3 border-b-[3px] border-double border-[#14243A] pb-3">
      <span className="h-5 w-1 bg-[#C62828]" />
      <h2 className={`${fHeadline} text-lg font-black tracking-tight text-[#14243A]`}>{title}</h2>
    </div>
  );
}

function AdSlot({ size, className = "" }: { size: AdSize; className?: string }) {
  const ad = ADS[size];

  return (
    <aside aria-label="Advertisement" className={`flex flex-col items-center ${className}`}>
      <p className={`${fLabel} mb-2 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#9299A3]`}>Advertisement</p>
      {ad.image ? (
        <a href={ad.href ?? "#"} target="_blank" rel="sponsored noopener noreferrer" className={`group block overflow-hidden ${AD_BOX[size]}`}>
          <div
            role="img"
            aria-label={ad.alt ?? "Advertisement"}
            className="h-full w-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
            style={{ backgroundImage: `url("${ad.image}")` }}
          />
        </a>
      ) : (
        <div className={`flex flex-col items-center justify-center gap-2 border border-dashed border-[#CFCBC0] bg-[#EFEBE2] text-center ${AD_BOX[size]}`}>
          <span className={`${fHeadline} text-lg font-black italic text-[#B9B3A5]`}>Your ad here</span>
          <span className={`${fLabel} text-[9px] font-semibold uppercase tracking-[0.22em] text-[#9299A3]`}>
            {size === "skyscraper" ? "160 × 600" : size === "rectangle" ? "300 × 250" : "728 × 90"}
          </span>
        </div>
      )}
    </aside>
  );
}

function SiteHeader() {
  return (
    <header className="border-b border-[#DCD9D1] bg-[#F7F5F0]">
      <div className="border-b border-[#E2E1D9]">
        <div className={`${fLabel} mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#737B87] sm:px-6`}>
          <Link href="/news" className="inline-flex items-center gap-2 transition hover:text-[#C62828]">
            <ArrowLeft size={13} />
            Back to Homepage
          </Link>
          <span className="hidden items-center gap-2 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C62828]" />
            Independent journalism
          </span>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-5 pt-7 text-center sm:px-6">
        <Link href="/news">
          <h1 className="text-3xl sm:text-5xl"><Wordmark /></h1>
        </Link>
        <p className={`${fBody} mt-2 text-sm italic text-[#737B87]`}>Independent Journalism · Informed Perspectives</p>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6"><DoubleRule /></div>
    </header>
  );
}

function ArticleKickers({ article }: { article: Article }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <span className={`${fLabel} bg-[#C62828] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white`}>
        {article.category?.name ?? "News"}
      </span>
      {article.isFeatured && (
        <span className={`${kickerClass} flex items-center gap-2`}>
          <span className="h-px w-6 bg-[#C62828]" />
          Editor&apos;s Selection
        </span>
      )}
    </div>
  );
}

function MetaItem({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className={`${fLabel} flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#596575]`}>
      <Icon size={14} className="text-[#C62828]" />
      <span>{children}</span>
    </div>
  );
}

function ArticleMetaBar({ article, readingTime }: { article: Article; readingTime: number }) {
  return (
    <div className="mx-auto mt-10 max-w-4xl border-y-[3px] border-double border-[#14243A] py-5">
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        <MetaItem icon={Clock3}>{formatArticleDate(article.publishedAt)}</MetaItem>
        {article.source?.name && <MetaItem icon={Globe2}>{article.source.name}</MetaItem>}
        <MetaItem icon={BookOpen}>{readingTime} min read</MetaItem>
        <MetaItem icon={Eye}>{article.viewCount} views</MetaItem>
      </div>
    </div>
  );
}

function ArticleHero({ article, description, readingTime }: { article: Article; description: string; readingTime: number }) {
  return (
    <section className="mx-auto max-w-5xl px-4 pt-12 text-center sm:px-6 sm:pt-16">
      <ArticleKickers article={article} />
      <h1 className={`${fHeadline} mx-auto mt-8 max-w-4xl text-4xl font-black leading-[1.08] tracking-tight text-[#14243A] sm:text-5xl lg:text-7xl`}>
        {article.title}
      </h1>
      {description && (
        <p className={`${fBody} mx-auto mt-8 max-w-3xl text-xl italic leading-9 text-[#596575] sm:text-2xl sm:leading-10`}>{description}</p>
      )}
      <ArticleMetaBar article={article} readingTime={readingTime} />
    </section>
  );
}

function ArticleCover({ article }: { article: Article }) {
  if (!article.coverImage) return null;
  return (
    <figure className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
      <div className="relative">
        <div
          role="img"
          aria-label={article.title}
          className="aspect-video w-full bg-[#E9E5DC] bg-cover bg-center bg-no-repeat shadow-[0_30px_80px_rgba(20,36,58,0.18)]"
          style={{ backgroundImage: `url("${article.coverImage}")` }}
        />
        <span className="absolute left-0 top-0 h-1 w-24 bg-[#C62828]" />
      </div>
      <figcaption className={`${fBody} mt-4 flex items-center justify-center gap-3 text-sm italic text-[#9299A3]`}>
        <span className="h-px w-8 bg-[#CFCBC0]" />
        {article.title}
        <span className="h-px w-8 bg-[#CFCBC0]" />
      </figcaption>
    </figure>
  );
}

function OverviewSection({ description }: { description: string }) {
  return (
    <section>
      <SectionIntro label="Article Overview" title="What you need to know" className="mb-5 border-b border-[#DCD9D1] pb-4" />
      <p className={`${fBody} text-lg leading-[2.1] text-[#2B3441] sm:text-xl`}>{description}</p>
    </section>
  );
}

function ExcerptSection({ content }: { content: string }) {
  return (
    <section>
      <SectionIntro
        label="Publisher's Available Excerpt"
        title="Article Details"
        note="Content provided by the original news publisher."
        className="mb-6 border-t border-[#DCD9D1] pt-7"
      />
      <div className="space-y-7">
        {getParagraphs(content).map((paragraph, index) => (
          <p key={index} className={`${fBody} text-lg leading-[2.1] text-[#2B3441] sm:text-[1.2rem] ${index === 0 ? dropCapClass : ""}`}>
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  );
}

function PreviewUnavailable() {
  return (
    <section className="border border-[#E2E1D9] bg-white p-8 text-center">
      <BookOpen size={30} className="mx-auto text-[#C62828]" />
      <h2 className={`${fHeadline} mt-4 text-2xl font-bold text-[#14243A]`}>Article preview unavailable</h2>
      <p className={`${fBody} mt-3 text-base leading-8 text-[#737B87]`}>
        The publisher has not provided an article preview. You can continue reading from the original publisher.
      </p>
    </section>
  );
}

function ArticleBody({ description, content }: { description: string; content: string }) {
  const hasSeparateContent = content.length > 0 && content.toLowerCase() !== description.toLowerCase();

  return (
    <div className="space-y-12">
      {description && <OverviewSection description={description} />}
      {hasSeparateContent && <ExcerptSection content={content} />}
      {!description && !content && <PreviewUnavailable />}
      <EditorialDivider />
    </div>
  );
}

function TopicTags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <div className="mt-12">
      <h2 className={`${fLabel} mb-4 text-[11px] font-bold uppercase tracking-[0.22em] text-[#14243A]`}>Related Topics</h2>
      <div className="flex flex-wrap gap-2.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className={`${fBody} border border-[#D5D8DE] bg-white px-4 py-2 text-sm italic text-[#596575] transition hover:border-[#C62828] hover:bg-[#FCEEEE] hover:text-[#C62828]`}
          >
            #{tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function OriginalSource({ url, sourceName }: { url: string; sourceName?: string }) {
  return (
    <div className={`mt-12 sm:p-8 ${cardClass}`}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={kickerClass}>Continue the Full Story</p>
          <h2 className={`${fHeadline} mt-2 text-xl font-bold text-[#14243A]`}>Read the complete article</h2>
          <p className={`${fBody} mt-2 text-base italic text-[#596575]`}>
            This page displays the available publisher excerpt. Continue reading on {sourceName || "the original publisher"}.
          </p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${fLabel} inline-flex shrink-0 items-center justify-center gap-2 bg-[#14243A] px-5 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#C62828]`}
        >
          Read Full Story
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}

function BackToNews() {
  return (
    <div className="mt-16 border-t-[3px] border-double border-[#14243A] pt-8 text-center">
      <Link
        href="/news"
        className={`${fLabel} group inline-flex items-center gap-3 border border-[#14243A] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#14243A] transition hover:border-[#C62828] hover:bg-[#C62828] hover:text-white`}
      >
        <ArrowLeft size={15} className="transition group-hover:-translate-x-1" />
        Back to Latest News
        <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}

function ShareCard({ article }: { article: Article }) {
  if (!SITE_URL) return null;

  const url = encodeURIComponent(`${SITE_URL}${articleHref(article)}`);
  const text = encodeURIComponent(article.title);
  const links = [
    { label: "X / Twitter", href: `https://twitter.com/intent/tweet?url=${url}&text=${text}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${text}%20${url}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
  ];

  return (
    <div className={cardClass}>
      <SidebarHeading title="Share this story" />
      <div className="grid grid-cols-2 gap-2">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${fLabel} flex items-center justify-between border border-[#D5D8DE] px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[#596575] transition hover:border-[#C62828] hover:bg-[#FCEEEE] hover:text-[#C62828]`}
          >
            {link.label}
            <ArrowUpRight size={12} />
          </a>
        ))}
      </div>
    </div>
  );
}

function MostRead({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;

  return (
    <div className={cardClass}>
      <SidebarHeading title="Most Read" />
      <ol className="space-y-5">
        {articles.map((article, index) => (
          <li key={article._id} className="group flex gap-4 border-b border-[#EEEBE3] pb-5 last:border-0 last:pb-0">
            <span className={`${fHeadline} text-3xl font-black italic leading-none text-[#E0DACB]`}>{index + 1}</span>
            <div className="min-w-0">
              <p className={`${fLabel} text-[9px] font-bold uppercase tracking-[0.2em] text-[#C62828]`}>{article.category?.name ?? "News"}</p>
              <Link href={articleHref(article)}>
                <h3 className={`${fHeadline} ${headlineHover} mt-1 text-base font-bold leading-snug text-[#14243A]`}>{article.title}</h3>
              </Link>
              <p className={`${fBody} mt-1 text-xs italic text-[#9299A3]`}>{formatArticleDate(article.publishedAt)}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function JoinCard() {
  return (
    <div className="relative overflow-hidden bg-[#14243A] p-6 text-white">
      <span className="absolute left-0 top-0 h-1 w-20 bg-[#C62828]" />
      <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5A09A]`}>Reader membership</p>
      <h2 className={`${fHeadline} mt-3 text-2xl font-black leading-tight`}>
        Journalism that <span className="font-normal italic text-[#D9A39D]">goes deeper.</span>
      </h2>
      <p className={`${fBody} mt-3 text-base leading-7 text-white/70`}>Create a free account to follow the stories that matter to you.</p>
      <Link
        href="/register"
        className={`${fLabel} mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#C62828] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#A91F1F]`}
      >
        Create free account
        <ArrowUpRight size={14} />
      </Link>
    </div>
  );
}

function ArticleSidebar({ article, trending }: { article: Article; trending: Article[] }) {
  return (
    <div className="space-y-8 lg:sticky lg:top-6">
      <AdSlot size="rectangle" />
      <ShareCard article={article} />
      <MostRead articles={trending} />
      <JoinCard />
    </div>
  );
}

function RelatedCard({ article }: { article: Article }) {
  return (
    <article className="group">
      <Link href={articleHref(article)}>
        <div className="relative aspect-video w-full overflow-hidden bg-[#E9E5DC]">
          {article.coverImage && (
            <div
              role="img"
              aria-label={article.title}
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url("${article.coverImage}")` }}
            />
          )}
          <span className={`${fLabel} absolute left-0 top-0 bg-[#C62828] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-white`}>
            {article.category?.name ?? "News"}
          </span>
        </div>
        <h3 className={`${fHeadline} ${headlineHover} mt-4 text-xl font-bold leading-snug text-[#14243A]`}>{article.title}</h3>
        <p className={`${fBody} mt-2 text-sm italic text-[#9299A3]`}>{formatArticleDate(article.publishedAt)}</p>
      </Link>
    </article>
  );
}

function RelatedStories({ articles, categoryName }: { articles: Article[]; categoryName?: string }) {
  if (articles.length === 0) return null;

  return (
    <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <div className="mb-7 flex items-end justify-between gap-4 border-b-[3px] border-double border-[#14243A] pb-3">
        <div className="flex items-stretch gap-3">
          <span className="w-1 bg-[#C62828]" />
          <div>
            <h2 className={`${fHeadline} text-2xl font-black tracking-tight text-[#14243A] sm:text-3xl`}>More to Read</h2>
            <p className={`${fBody} mt-1 text-sm italic text-[#737B87]`}>{categoryName ? `More stories from ${categoryName}` : "Continue exploring the newsroom"}</p>
          </div>
        </div>
      </div>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <RelatedCard key={article._id} article={article} />
        ))}
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-16 bg-[#14243A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6">
        <h2 className="text-2xl"><Wordmark light /></h2>
        <p className={`${fBody} mt-2 text-sm italic text-white/60`}>Independent journalism. Informed perspectives.</p>
        <div className="mx-auto mt-8 max-w-xs"><DoubleRule light /></div>
        <p className={`${fLabel} mt-6 text-[11px] tracking-wider text-white/40`}>© 2026 The Daily Chronicle. All rights reserved.</p>
      </div>
    </footer>
  );
}

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const categoryId = article.category?._id;

  const [trendingResult, relatedResult] = await Promise.allSettled([
    getTrendingArticles(),
    categoryId ? getArticlesByFilters({ page: 1, limit: RELATED_LIMIT + 1, sort: "newest", category: categoryId }) : Promise.resolve(null),
  ]);

  const trending = trendingResult.status === "fulfilled" ? trendingResult.value.filter((item) => item._id !== article._id).slice(0, MOST_READ_LIMIT) : [];
  const related = relatedResult.status === "fulfilled" && relatedResult.value ? relatedResult.value.articles.filter((item) => item._id !== article._id).slice(0, RELATED_LIMIT) : [];

  const description = cleanArticleText(article.description);
  const content = cleanArticleText(article.content);
  const readingTime = getReadingTime([description, content].filter(Boolean).join(" "));

  return (
    <main className={`${playfair.variable} ${sourceSerif.variable} ${libreFranklin.variable} ${fBody} min-h-screen bg-[#F7F5F0]`}>
      <ReadingHistoryTracker articleId={article._id.toString()} />
      <SiteHeader />
      <article className="pb-6">
        <ArticleHero article={article} description={description} readingTime={readingTime} />
        <ArticleCover article={article} />

        <div className="mx-auto mt-14 grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[160px_minmax(0,1fr)_300px]">
          <div className="sticky top-6 hidden xl:block">
            <AdSlot size="skyscraper" />
          </div>

          <div className="mx-auto w-full max-w-3xl">
            <ArticleAccess slug={slug} description={description} initialContent={content}/>
            <AINewsPanel articleId={article._id.toString()} />
            <AdSlot size="banner" className="mt-12" />
            <TopicTags tags={article.tags ?? []} />
            {article.isExternal && article.articleUrl && <OriginalSource url={article.articleUrl} sourceName={article.source?.name} />}
            <BackToNews />
          </div>

          <ArticleSidebar article={article} trending={trending} />
        </div>
      </article>

      <RelatedStories articles={related} categoryName={article.category?.name} />
      <SiteFooter />
    </main>
  );
}