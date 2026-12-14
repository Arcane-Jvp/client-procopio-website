import type { ComponentProps, ReactElement } from "react";
import { EmailIcon, InstagramIcon, LinkedInIcon } from "@/components/atom/SocialIcons";

type SvgProps = ComponentProps<"svg">;

export const SITE = {
  name: "Procópio",
  url: "https://procoopio.com.br",
  email: "Procopiojvd@gmail.com",
  jobTitle: "Designer Gráfico & UX",
  title: "Procópio — Designer Gráfico & UX | Portfólio",
  description:
    "Portfólio de Procópio, Designer Gráfico e UX especializado em criar experiências visuais únicas e funcionais.",
  keywords: "design gráfico, ux design, portfólio, design visual, procópio",
  image: "https://procoopio.com.br/og-image.png",
} as const;

export type SocialLink = {
  id: "linkedin" | "instagram" | "email";
  label: string;
  href: string;
  icon: (props: SvgProps) => ReactElement;
  target?: "_blank";
  rel?: string;
  includeInSchema?: boolean;
  iconClassName?: string;
};

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/jo%C3%A3o-victor-proc%C3%B3pio-dos-santos-540095294",
    icon: LinkedInIcon,
    target: "_blank",
    rel: "noopener noreferrer",
    includeInSchema: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/arcane_jvp",
    icon: InstagramIcon,
    target: "_blank",
    rel: "noopener noreferrer",
    includeInSchema: true,
  },
  {
    id: "email",
    label: "Email",
    href: `mailto:${SITE.email}`,
    icon: EmailIcon,
    iconClassName: "h-6 w-6 md:h-7 md:w-7",
  },
] as const;
