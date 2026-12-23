import { Link } from "../routing/LocalizedLink";

type Story = { slug: string; title: string; category: string };
export function MoreBlog({ stories, english=false }: { stories: Story[]; english?: boolean }) {
  if (!stories.length) return null;
  return <section className="mt-16 border-t border-border-subtle pt-10">
    <h2 className="font-serif text-[30px] text-text-primary">{english ? "Keep reading" : "Poursuivre la lecture"}</h2>
    <div className="mt-6 grid gap-8 md:grid-cols-2">
      {stories.map(story => <Link to={`/blog/${story.slug}`} key={story.slug} className="group">
        <span className="text-xs uppercase tracking-widest text-text-accent">{story.category}</span>
        <h3 className="mt-2 font-serif text-2xl text-text-primary group-hover:underline">{story.title}</h3>
      </Link>)}
    </div>
  </section>;
}
