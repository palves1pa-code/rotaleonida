import { Pacifico } from "next/font/google";

// Letra cursiva só do nome "Flagra" (carregada apenas nas páginas do Flagra)
const cursiva = Pacifico({ weight: "400", subsets: ["latin"], display: "swap", variable: "--flagra-cursiva" });

export default function LayoutFlagra({ children }: { children: React.ReactNode }) {
  return <div className={cursiva.variable}>{children}</div>;
}
