import type { ProgressoStore } from "./tipos";
import { conta, passe } from "../passe";
import { evento } from "../eventos";
import { quando } from "./quando";

const VAZIO: ReadonlySet<string> = new Set();

export class LocalStorageProgresso implements ProgressoStore {
  constructor(private readonly CHAVE = "rotaleonida:achados:v1") {}
  private atual: ReadonlySet<string> = VAZIO;
  private carregado = false;
  private ouvintes = new Set<() => void>();

  private carregar() {
    if (this.carregado || typeof window === "undefined") return;
    this.carregado = true;
    try {
      const bruto = window.localStorage.getItem(this.CHAVE);
      const lista = bruto ? (JSON.parse(bruto) as unknown) : [];
      this.atual = new Set(Array.isArray(lista) ? lista.filter((x) => typeof x === "string") : []);
    } catch {
      this.atual = new Set();
    }
    window.addEventListener("storage", (e) => {
      if (e.key !== this.CHAVE) return;
      this.carregado = false;
      this.carregar();
      this.avisar();
    });
  }

  private salvar() {
    try {
      window.localStorage.setItem(this.CHAVE, JSON.stringify([...this.atual]));
    } catch {
      /* modo privado ou armazenamento cheio: mantém só em memória */
    }
  }

  private avisar() {
    this.ouvintes.forEach((fn) => fn());
  }

  ler() {
    this.carregar();
    return this.atual;
  }

  definir(id: string, achado: boolean) {
    this.carregar();
    if (this.atual.has(id) === achado) return;
    const favorito = this.CHAVE.includes("favoritos");
    const rota = this.CHAVE.includes("minha-rota");
    if (rota ? passe.barrar("rota") : conta.exigir(favorito ? "favoritos" : "progresso")) return;
    if (achado && rota) evento("minha_rota_adicionado");
    else if (achado) evento(favorito ? "favorito_marcado" : "progresso_marcado", { tipo: id.split(":")[0].includes("-") ? "local" : id.split(":")[0] });
    const novo = new Set(this.atual);
    if (achado) novo.add(id);
    else novo.delete(id);
    this.atual = novo;
    this.salvar();
    if (!favorito && !rota) quando.registrar(id, achado);
    this.avisar();
  }

  substituir(ids: Iterable<string>) {
    this.carregar();
    this.atual = new Set(ids);
    this.salvar();
    this.avisar();
  }

  limpar() {
    this.atual = new Set();
    this.salvar();
    this.avisar();
  }

  assinar(fn: () => void) {
    this.ouvintes.add(fn);
    return () => {
      this.ouvintes.delete(fn);
    };
  }
}
