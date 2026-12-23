import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AboutProps } from "~/lib/data";
import { cn } from "~/lib/utils";

interface AboutV4Props {
  about: AboutProps | null;
  /** Where "Conocer más" goes: /nosotros when the page exists. */
  moreHref: string;
}

// Same darker brand ink as the v3 blocks, so a pale brand still reads as text.
// The `color:` hint keeps tailwind-merge from taking it for a font size.
const BRAND_INK = "text-[color:color-mix(in_srgb,hsl(var(--brand))_55%,black)]";

/**
 * `features_props.aboutStyle: "v4"` · «Presentación»: a portrait photo with a
 * brand-coloured block behind it, beside a big heading, the text and the
 * agency's values as a numbered list (01, 02…). With no values the list shows
 * the services instead. On a faint tint of the brand colour, so it doesn't
 * look like the v1 header-and-grid or the v3 half-screen split that most
 * sites have (Javier, 16-dic-2026, the Quatro site: «todos lo tienen de la
 * misma forma»).
 */
export function AboutV4({ about, moreHref }: AboutV4Props) {
  const eyebrow = about?.title || "Sobre Nosotros";
  const heading = about?.subtitle || "";
  const paragraphs = [about?.content, about?.content2].filter(
    (p): p is string => !!p?.trim(),
  );
  const values = about?.values?.filter((v) => v.title?.trim()) ?? [];
  const items =
    values.length > 0
      ? values.map((v) => ({ title: v.title, description: v.description }))
      : (about?.extendedServices?.length
          ? about.extendedServices
          : (about?.services ?? [])
        ).map((s) => ({
          title: s.title,
          description: "description" in s ? s.description : undefined,
        }));
  const list = items.slice(0, 4);
  const image = about?.image;
  const kpi =
    about?.showKPI && about.kpi1Name && about.kpi1Data
      ? { name: about.kpi1Name, data: about.kpi1Data }
      : null;

  return (
    <section
      id="about"
      data-vesta="nosotros"
      className="mx-[calc(50%-50vw)] bg-[color:color-mix(in_srgb,hsl(var(--brand))_6%,white)] py-24 sm:py-28 lg:py-36"
    >
      <div
        className={cn(
          "mx-auto grid max-w-6xl items-center gap-16 px-6 sm:px-10 lg:gap-20",
          image && "lg:grid-cols-12",
        )}
      >
        {image && (
          <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
            <div
              aria-hidden
              className="absolute -bottom-5 -right-5 h-full w-full bg-brand sm:-bottom-6 sm:-right-6"
            />
            <div
              className="relative aspect-[4/5] overflow-hidden"
              data-vesta="nosotros.imagen"
            >
              <Image
                src={image}
                alt={eyebrow}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
            {kpi && (
              <div className="absolute -left-4 bottom-8 bg-white px-6 py-4 shadow-sm sm:-left-8">
                <div className={cn("text-3xl font-normal", BRAND_INK)}>
                  {kpi.data}
                </div>
                <div className="mt-1 text-xs uppercase tracking-eyebrow text-muted-foreground">
                  {kpi.name}
                </div>
              </div>
            )}
          </div>
        )}

        <div
          className={cn(
            image ? "lg:col-span-7" : "mx-auto max-w-3xl",
          )}
        >
          <span
            className="text-xs font-normal uppercase tracking-[0.3em] text-brand"
            data-vesta="nosotros.titulo"
          >
            {eyebrow}
          </span>
          {heading && (
            <h2
              className={cn(
                "mt-5 text-[clamp(30px,3.6vw,48px)] font-normal leading-[1.1]",
                BRAND_INK,
              )}
              data-vesta="nosotros.subtitulo"
            >
              {heading}
            </h2>
          )}
          <div className="mt-8 space-y-4" data-vesta="nosotros.texto">
            {paragraphs.map((p, i) => (
              <p
                key={i}
                className="whitespace-pre-line text-base font-light leading-relaxed text-muted-foreground"
              >
                {p}
              </p>
            ))}
          </div>

          {list.length > 0 && (
            <ol
              className="mt-12 grid gap-x-10 sm:grid-cols-2"
              data-vesta="nosotros.valores"
            >
              {list.map((item, i) => (
                <li
                  key={`${item.title}-${i}`}
                  className="border-t border-foreground/10 py-5"
                  data-vesta="nosotros.valor"
                  data-vesta-i={i}
                  data-vesta-nombre={item.title}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="text-sm tabular-nums text-brand">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={cn("text-lg font-normal", BRAND_INK)}>
                      {item.title}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-2 pl-9 text-sm font-light leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}

          <Link
            href={moreHref}
            className={cn(
              "group mt-10 inline-flex items-center gap-3 border-b border-brand pb-1 text-sm font-normal uppercase tracking-eyebrow",
              BRAND_INK,
            )}
          >
            Conocer más
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
