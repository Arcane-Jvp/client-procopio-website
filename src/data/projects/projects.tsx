import type { ReactNode } from "react";

import type { ResponsiveImageUrls } from "@/utils/cloudinary";
import LogoMl from "@/components/atom/LogoMl";
import { publicPortfolioArt } from "@/data/figmaPreview";
import {
  babyDriverPosterImage,
  commentLogoMP,
  hazardPosterImage,
  porschePosterImage,
  projectsGallery,
  type GalleryItem,
} from "./projectsData";

export interface ProjectItem {
  id: string;
  src: string | ReactNode;
  alt?: string;
  title?: string;
  description?: string;
  content?: {
    palette?: string[];
    typography?: string[];
    typographyColors?: string[];
    mockups?: { title: string; image?: Pick<ResponsiveImageUrls, "src"> & Partial<ResponsiveImageUrls>; aspectRatio?: string; objectFit?: "cover" | "contain" }[];
    galleryImages?: GalleryItem[];
    comments?: { name: string; date: string; comment: string; photo: ResponsiveImageUrls }[];
  };
  srcSet?: string;
  placeholderSrc?: string;
  sizes?: string;
}

function provisionalPoster(name: string): string {
  const asset = publicPortfolioArt(`${name}-poster`);
  if (!asset) throw new Error(`Missing approved poster: ${name}`);
  return asset;
}

export const projects: ProjectItem[] = [
  {
    id: "1",
    ...babyDriverPosterImage,
    alt: "Pôster do filme Baby Driver",
    title: "Pôster Em Ritmo de Fuga",
    description:
      "Projeto desenvolvido na disciplina de Introdução à Tipografia. Objetivo: criar um retrato tipográfico do personagem principal do filme Em Ritmo de Fuga (Baby Driver). Construção da imagem utilizando apenas frases, palavras e atributos que representam a persona do personagem. A composição explora o contraste entre cores vibrantes e a silhueta escura. Resultado: peça que une linguagem textual e identidade visual, mostrando a tipografia como forma expressiva.",
    content: {
      palette: ["#1D1D1B", "#D93250", "#E0D8A3", "#D7D0BE"],
      typography: ["Gunsplay"],
      typographyColors: ["#D93250"],
      mockups: [
        { title: "Pôster emoldurado", aspectRatio: "1 / 1" },
        { title: "Pôster curvado", aspectRatio: "4 / 3" },
        { title: "Pôster instalado", aspectRatio: "1 / 1" },
      ],
      galleryImages: projectsGallery.babyDriver,
    },
  },
  {
    id: "2",
    src: (
      <LogoMl
        className="w-full h-auto text-logo"
        ariaLabel="Logotipo do Marcos Pilgrim"
      />
    ),
    alt: "Logotipo do Marcos Pilgrim",
    title: "Logotipo ML",
    description:
      "Logo desenvolvida para uso pessoal de um cliente. Construída a partir das iniciais do nome do cliente, no caso o M e L. Estruturada com simetria geométrica para transmitir equilíbrio, precisão e profissionalismo. Inclui estrelas de quatro pontas como referência a logos anteriores do cliente. Resultado: identidade visual que une modernidade e resgate histórico da marca pessoal do cliente.",
    content: {
      comments: [
        {
          name: "Marcos Lopes",
          date: "15/07/2025",
          comment: "Gostei muito da logo, ficou perfeita para o meu trabalho, vou fazer um redesign da marca e começar a usar ela 😁🙏🏻",
          photo: commentLogoMP,
        },
      ],
    },
  },
  {
    id: "3",
    ...porschePosterImage,
    alt: "Pôster do carro Porsche 911 GT3",
    title: "Pôster Porsche 911 GT3",
    description:
      "Peça gráfica inspirada no modelo Porsche 911 GT3. A imagem do veículo foi capturada no jogo Forza Horizon 5. Todas informações utilizadas foram baseadas no site oficial da Porsche, garantindo autenticidade. A composição destaca o caráter esportivo do modelo por meio de: > Paleta de cores quase monocromática. > Equilíbrio visual. > Clareza informativa. Resultado: pôster que une simplicidade estética e valorização dos atributos do veículo.",
    content: {
      palette: ["#46518C", "#79A2F2", "#57B7F2", "#D96704", "#F2F2F2"],
      typography: ["Uniwars"],
      typographyColors: ["#57B7F2"],
      mockups: [{"title": "Pôster na parede"}, {"title": "Pôster em suporte de rua"}, {"title": "Pôster em painel"}],
      galleryImages: projectsGallery.porsche,
    },
  },
  {
    id: "4",
    ...hazardPosterImage,
    alt: "Pôster do RPG Hazard: Mundo Titânico",
    title: "Pôster Hazard Mundo Titânico",
    description:
      "Pôster desenvolvido em parceria com o artista Itzo responsável pela ilustração do personagem Hazard. Projeto criado para divulgar o RPG Mundo Titânico, ainda em produção. A composição explora: > Uso expressivo da tipografia. > Forte contraste de cores para destaque visual. > Aplicação de texturas para dar identidade e diferenciação. Resultado: peça promocional que valoriza o personagem principal e fortalece a divulgação do universo do RPG.",
    content: {
      palette: ["#3B0273", "#2E0259", "#F2E638", "#F20505", "#A60303"],
      typography: ["Rocky Compressed", "Vicente"],
      typographyColors: ["#3B0273", "#F20505"],
      mockups: [{"title": "Pôster em painel"}, {"title": "Pôster curvado"}, {"title": "Pôster instalado"}],
      galleryImages: projectsGallery.hazard,
    },
  },
  {
    id: "5",
    src: provisionalPoster("tfi"),
    alt: "Capa amarela do Cardápio TFI",
    title: "Cardápio TFI",
    description: "Identidade visual e projeto gráfico de um cardápio para um trabalho de conclusão de curso em Gastronomia. As ilustrações de ingredientes e a paleta dourada conectam a capa ao menu e às aplicações impressas.",
  },
  {
    id: "6",
    src: provisionalPoster("duda"),
    alt: "Convite de aniversário da Duda inspirado em Monster High",
    title: "Convite Duda",
    description: "Convite de aniversário inspirado em Monster High. O lettering rosa, os personagens e a moldura escura dão personalidade à peça e organizam as informações da festa.",
  },
  {
    id: "7",
    src: provisionalPoster("time"),
    alt: "Pôster azul Time Move Slow, com uma figura branca a cavalo",
    title: "Time Move Slow",
    description: "Pôster autoral inspirado na música Time Moves Slow, da banda BADBADNOTGOOD. A figura a cavalo, a tipografia em destaque e os tons de azul traduzem o clima da faixa.",
  },
];

export default projects;
