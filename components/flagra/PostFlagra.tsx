"use client";
// Um post do Flagra: /flagra/post?id=...
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useConta } from "@/lib/nuvem";
import { minhasCurtidas, umPost, type Post } from "@/lib/flagra";
import { CartaoPost, MarcaFlagra, useCurtidas } from "./comum";

export function PostFlagra() {
  const id = useSearchParams().get("id") ?? "";
  const conta = useConta();
  const meu = conta.usuario?.id ?? null;
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [iniciais, setIniciais] = useState<Set<string>>(new Set());
  const [apagado, setApagado] = useState(false);

  useEffect(() => {
    if (!/^[0-9a-f-]{36}$/.test(id)) return setPosts([]);
    umPost(id).then((p) => setPosts(p ? [p] : [])).catch(() => setPosts([]));
  }, [id, meu]);
  const temPost = useMemo(() => !!posts?.length, [posts]);
  useEffect(() => {
    if (meu && temPost) minhasCurtidas(meu, [id]).then(setIniciais).catch(() => {});
  }, [meu, temPost, id]);
  const [curtidos, alternar] = useCurtidas(posts ?? [], (f) => setPosts((p) => f(p ?? [])), iniciais);

  return (
    <div className="flagra flagra--post">
      <Link prefetch={false} href="/flagra" className="flagra-voltar"><ArrowLeft size={18} aria-hidden /> <MarcaFlagra tamanho={22} /></Link>
      {apagado ? (
        <div className="galera-vazio"><p><b>Post apagado.</b></p></div>
      ) : posts === null ? (
        <p className="dica">Carregando…</p>
      ) : posts.length === 0 ? (
        <div className="galera-vazio"><p><b>Post não encontrado.</b> Ele pode ter sido apagado ou ainda estar em análise.</p></div>
      ) : (
        <CartaoPost post={posts[0]} curtido={curtidos.has(posts[0].id)} onCurtir={alternar} onApagado={() => setApagado(true)} aberto />
      )}
    </div>
  );
}
