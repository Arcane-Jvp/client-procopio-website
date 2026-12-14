import { figmaPreview } from "@/data/figmaPreview";
import { getResponsiveImageUrls } from "@/utils/cloudinary";
import ResponsiveImage from "@/components/atom/ResponsiveImage";
import "./About.css";

// Temporary portrait from the existing portfolio; replace with the approved 1.8 portrait.
const profileImage = getResponsiveImageUrls({
  publicId: "Copio_kphmvi.jpg",
  fallbackWidth: 800,
  crop: { x: 0, y: 75, w: 800, h: 500 },
  sizes: "(width < 48rem) 90vw, min(25vw, 31rem)",
});

const notebookImage = getResponsiveImageUrls({
  publicId: "Card_xwv1hp.png",
  fallbackWidth: 1024,
  sizes: "(width < 48rem) 90vw, min(46vw, 57rem)",
});

const stickerImage = getResponsiveImageUrls({
  publicId: "Card_adesivo_uqegwn.png",
  fallbackWidth: 640,
  sizes: "(width < 48rem) 90vw, min(32vw, 40rem)",
});

export default function About() {
  const portrait = figmaPreview("about-portrait");
  const notebook = figmaPreview("about-services");
  const stickers = figmaPreview("about-stickers");
  return (
    <section
      id="sobre"
      aria-labelledby="about-heading"
      className="portfolio-frame portfolio-about text-primary"
    >
      <div className="portfolio-about__row portfolio-about__row--bio">
        <div className="portfolio-about__card">
          <h2 id="about-heading" className="portfolio-about__heading">
            Quem sou?
          </h2>
          <p className="portfolio-about__copy">
            Olá, sou o João, mais conhecido como Procópio. Sou estudante,
            designer, criativo e fotógrafo nas horas livres. Atualmente, curso
            o bacharelado em Design, desenvolvendo projetos autorais e trabalhos
            freelancer. Meu foco é expandir meu portfólio e continuar crescendo
            profissionalmente a cada novo desafio. Como designer, meu maior
            objetivo é transformar as ideias dos meus clientes em projetos que
            comuniquem sua mensagem de forma clara, criativa e eficiente.
          </p>
        </div>
        <figure className="portfolio-about__image portfolio-about__portrait" data-figma-portrait={portrait ? "" : undefined}>
          <ResponsiveImage
            {...(portrait ? { src: portrait } : profileImage)}
            alt="Retrato de Procópio"
            containerClassName="w-full h-full"
          />
          <figcaption className="sr-only">Foto de Procópio</figcaption>
        </figure>
      </div>

      <div className="portfolio-about__row portfolio-about__row--services">
        <figure className="portfolio-about__image">
          <ResponsiveImage
            {...(notebook ? { src: notebook } : notebookImage)}
            alt="Exemplo de projeto do portfólio"
            containerClassName="w-full h-full"
          />
          <figcaption className="sr-only">
            Imagem ilustrativa de projetos
          </figcaption>
        </figure>

        <div className="portfolio-about__card">
          <h2 className="portfolio-about__heading">Quais serviços ofereço?</h2>
          <dl className="portfolio-about__services">
            <div>
              <dt>Identidade Visual:</dt>
              <dd>Desenvolvimento de logotipos, identidades visuais e manuais de marca com o objetivo de fortalecer a presença da marca.</dd>
            </div>
            <div>
              <dt>Design Gráfico:</dt>
              <dd>Criação de cartazes, folders, banners e materiais promocionais que comunicam ideias de forma objetiva e clara.</dd>
            </div>
            <div>
              <dt>UI &amp; Web Design:</dt>
              <dd>Projeto interfaces para sites e aplicativos, unindo estética, funcionalidade e uma boa experiência de navegação.</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="portfolio-about__row portfolio-about__row--education">
        <div className="portfolio-about__card portfolio-about__education">
          <h2 className="portfolio-about__heading">Formações</h2>

          <div className="portfolio-about__school">
            <span className="max-md:self-start">
              ETEC MCM Técnico de T.I para internet:
            </span>
            <span
              className="flex-1 mx-2 mt-2.5 border-b-2 border-dotted border-primary max-md:hidden"
              aria-hidden="true"
            />
            <time className="max-md:self-start" dateTime="2020-2023">
              2020 - 2023 Concluído
            </time>
          </div>

          <div className="portfolio-about__school">
            <span className="max-md:self-start">
              FIAM FAAM Bacharelado em Design:
            </span>
            <span
              className="flex-1 mx-2 mt-2.5 border-b-2 border-dotted border-primary max-md:hidden"
              aria-hidden="true"
            />
            <time className="max-md:self-start" dateTime="2024-2027">
              2024 - 2027 Em andamento
            </time>
          </div>
        </div>

        <figure className="portfolio-about__image bg-foreground">
          <ResponsiveImage
            {...(stickers ? { src: stickers } : stickerImage)}
            alt="Amostra de adesivos e artes"
            containerClassName="w-full h-full"
          />
          <figcaption className="sr-only">
            Amostra de adesivos criados
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
