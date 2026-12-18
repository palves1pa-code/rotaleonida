import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { MarcaFlagra } from "@/components/flagra/comum";

export const metadata: Metadata = {
  title: "Snapmatic no GTA 6: o que é, missões, itens e o que some se você não usar",
  description:
    "Como funciona o Snapmatic, a rede social do celular no GTA 6: posts que liberam missões e recompensas, o Cheetah 1010 que pode ser perdido, os animais do Bret, a câmera e o Photo Studio. Tudo com fonte.",
  alternates: { canonical: "/flagra/snapmatic" },
};

const F = {
  gamespotApps: "https://www.gamespot.com/articles/all-gta-6-smartphone-apps-and-what-they-do/",
  wiki: "https://gta.fandom.com/wiki/Snapmatic",
  gtabaseFoto: "https://www.gtabase.com/gta-6/articles/how-to-take-photos-with-your-phone-in-gta-6",
  gtabaseCap3: "https://www.gtabase.com/gta-6/articles/things-to-do-before-the-last-mission-of-chapter-3-in-gta-6",
  gtabaseCheetah: "https://www.gtabase.com/gta-6/vehicles/1010-cheetah",
  gtabaseGaragem: "https://www.gtabase.com/gta-6/properties/southside-storage",
  gamespot1010: "https://www.gamespot.com/articles/gta-6-1010-murals-grotti-cheetah/",
  pcBuck: "https://www.pcgamer.com/games/grand-theft-auto/gta-6-legendary-animals-unique-buck/",
  pcBear: "https://www.pcgamer.com/games/grand-theft-auto/gta-6-legendary-animals-unique-black-bear/",
  gtabaseBret: "https://www.gtabase.com/gta-6/strangers/brets-hunting-decks",
  gtabaseRebel: "https://www.gtabase.com/gta-6/vehicles/brets-rebel",
  gtabaseTrofeus: "https://www.gtabase.com/articles/gta-6/gta-6-achievements-trophies-list-ps5-xbox-series",
  wikiAnimais: "https://gta.fandom.com/wiki/Animals_in_GTA_VI",
  gtabasePeewee: "https://www.gtabase.com/gta-6/map/?feature=waink-peewee",
  gamespotPeewee: "https://www.gamespot.com/articles/all-peewees-billboard-locations-in-gta-6/",
  gtabaseFotoMissao: "https://www.gtabase.com/gta-6/missions/photo-shoot",
  wikiSegredos: "https://gta.fandom.com/wiki/Secrets_and_Easter_Eggs_in_GTA_VI",
  gamespotPhotoStudio: "https://www.gamespot.com/articles/gta-6-photo-mode-photo-studio/",
};

function Fonte({ href, nome }: { href: string; nome: string }) {
  return (
    <a className="flagra-fonte" href={href} target="_blank" rel="noopener noreferrer">
      {nome}
    </a>
  );
}

export default function SnapmaticNoGta6() {
  return (
    <Pagina>
      <span className="rotulo-placa">Guia · atualizado em 17 de dezembro de 2026</span>
      <h1>Snapmatic no GTA 6: o que é e por que vale abrir sempre</h1>
      <p>
        O Snapmatic é a rede social do celular de Jason e Lucia, a versão do jogo para o Instagram. No GTA 6 ele é um
        feed para <b>ler</b>: alguns posts liberam missões e recompensas, e pelo menos um deles some conforme a história
        avança. Quem não abre o app pode perder carro, garagem e roupa. <Fonte href={F.gamespotApps} nome="GameSpot" />
      </p>

      <div className="flagra-aviso">
        <p>
          <b>Atenção:</b> parte destas informações vem de resumos das páginas citadas, porque alguns desses sites não
          puderam ser abertos direto. Cada item mostra a fonte; confira lá antes de planejar algo importante. Quando as
          fontes discordam, a gente avisa.
        </p>
      </div>

      <h2>Como funciona</h2>
      <ul>
        <li>
          Você navega pelo feed, abre perfis, segue contas e curte posts de moradores, marcas e influenciadores. O feed
          tem fotos, vídeos curtos, comentários e anúncios. <Fonte href={F.wiki} nome="GTA Wiki" />
        </li>
        <li>
          Jason e Lucia <b>não publicam</b> fotos no Snapmatic (estão fugindo da polícia). Eles só trocam fotos entre si
          em particular. Isso é diferente do GTA V, em que dava para postar. <Fonte href={F.wiki} nome="GTA Wiki" />
        </li>
        <li>
          Lembretes do celular podem levar a posts do Snapmatic, e alguns posts abrem missões
          secundárias. <Fonte href={F.gamespotApps} nome="GameSpot" />
        </li>
      </ul>

      <h2>O que depende do Snapmatic</h2>

      <h3>Murais da 1010 e o Cheetah 1010 (Capítulo 3, perdível)</h3>
      <ul>
        <li>
          <b>Como começa:</b> abra o post “New 1010 X Grotti Collab”, da conta @1010. Depois fotografe 5 murais em Vice
          City com o app <b>Câmera</b> (não o WAiNK). Fotos tiradas antes de abrir o post não
          contam. <Fonte href={F.gtabaseCap3} nome="GTABase" />
        </li>
        <li>
          <b>Recompensa:</b> um Cheetah ’95 exclusivo (Cheetah 1010) e uma garagem de graça, a Southside Storage, com
          código 1010 no teclado. <Fonte href={F.gtabaseCheetah} nome="GTABase (carro)" /> <Fonte href={F.gtabaseGaragem} nome="GTABase (garagem)" />
        </li>
        <li>
          <b>Some com a história:</b> o post sai do ar no meio do jogo. A GTABase fala em algo entre 46% e 55% de
          progresso. A GameSpot fala em cerca de 55%, antes do arco do assalto ao cartel, e sugere conferir logo depois
          de Dealer’s Choice. O momento exato não está confirmado, então faça assim que o post
          aparecer. <Fonte href={F.gtabaseCap3} nome="GTABase" /> <Fonte href={F.gamespot1010} nome="GameSpot" />
        </li>
      </ul>

      <h3>Animais do Snapmatic (caçadas do Bret Vogel)</h3>
      <ul>
        <li>
          Bret Vogel manda mensagens sobre “animais do Snapmatic”, bichos únicos que viralizaram no app. O primeiro é um
          cervo único perto de Grayson, que paga de $6.400 a $11.250. O Bret busca a carcaça. O segundo é um urso-negro
          único ao sul de Hamlet. <Fonte href={F.pcBuck} nome="PC Gamer (cervo)" /> <Fonte href={F.pcBear} nome="PC Gamer (urso)" />
        </li>
        <li>
          Os baralhos de alvos 13, 14 e 15 são a Pantera, o Coiote e a Raposa-branca do Snapmatic. Completar os 15
          baralhos libera a Rebel do Bret. <Fonte href={F.gtabaseBret} nome="GTABase" /> <Fonte href={F.gtabaseRebel} nome="GTABase (Rebel)" />
        </li>
        <li>
          Troféu <b>Fair Game</b>: dá para pegar cedo caçando um dos animais únicos do Snapmatic, fotografando a carcaça
          para o Bret e ligando para ele. <Fonte href={F.gtabaseTrofeus} nome="GTABase" />
        </li>
        <li>
          <b>As fontes discordam no número:</b> a GTABase fala em 9 animais únicos do Snapmatic, e a GTA Wiki descreve 8
          para o troféu Legendary Hunter. <Fonte href={F.gtabaseTrofeus} nome="GTABase" /> <Fonte href={F.wikiAnimais} nome="GTA Wiki" />
        </li>
      </ul>

      <h3>Outdoors da Peewees (boné e camiseta)</h3>
      <ul>
        <li>
          Abra primeiro o post da Peewees no Snapmatic. Sem isso, os outdoors não podem ser escaneados com o
          WAiNK. <Fonte href={F.gtabasePeewee} nome="GTABase" />
        </li>
        <li>
          São 4 outdoors, e as letras formam BELVILLE, que leva à Peewees de Belville. A recompensa é o boné e a camiseta
          Enigma x Peewees. <Fonte href={F.gamespotPeewee} nome="GameSpot" /> <Fonte href={F.gtabasePeewee} nome="GTABase" />
        </li>
      </ul>

      <h3>Missão da história “Photo/Shoot”</h3>
      <p>
        Missão principal do Capítulo 4, passada por Dre’Quan Priest. Jogando com a Lucia, você usa a câmera do celular
        para fotografar os Dimez posando num helicóptero. A GTABase não lista troféu para
        ela. <Fonte href={F.gtabaseFotoMissao} nome="GTABase" />
      </p>

      <h2>Câmera, galeria e Photo Studio</h2>
      <ul>
        <li>
          A <b>Câmera</b> é um app separado do Snapmatic. Ela tira fotos e selfies, e na selfie dá para mudar pose e
          expressão. <Fonte href={F.gamespotApps} nome="GameSpot" />
        </li>
        <li>
          <b>Comandos:</b> R2/RT fotografa, direcional para cima e para baixo dá zoom (até 5x na câmera traseira),
          direcional para os lados troca entre 17 filtros, L3/LS mostra a grade 3x3, L1/LB liga o flash e R3/RS vira
          para a selfie. <Fonte href={F.gtabaseFoto} nome="GTABase" />
        </li>
        <li>
          A <b>Galeria</b> guarda 32 fotos (abre na Câmera com Triângulo/Y), então apague as antigas. Ela também tem
          fotos de Jason e Lucia de antes da história começar. <Fonte href={F.gtabaseFoto} nome="GTABase" /> <Fonte href={F.gamespotApps} nome="GameSpot" />
        </li>
        <li>
          O <b>Photo Studio</b> é o modo foto, aberto pelo menu de pausa (Quadrado/X). Tem as abas Câmera, Efeitos,
          Iluminação, Veículo e Sobreposição (com estilos como Cartoon Universe, Found Footage e Pixel Art). Funciona com
          limites nas cenas de corte. <Fonte href={F.gamespotPhotoStudio} nome="GameSpot" />
        </li>
      </ul>

      <h2>Curiosidade</h2>
      <p>
        Um post de @erith anuncia o tênis “Strife”, com comentário de “zackattack”: referência a Aerith, Cloud e Zack, de
        Final Fantasy VII. <Fonte href={F.wikiSegredos} nome="GTA Wiki" />
      </p>

      <h2>Dicas rápidas</h2>
      <ul>
        <li>Abra o Snapmatic cedo e com frequência: posts como o da 1010 somem com a história.</li>
        <li>Para tarefas de foto (como os murais), use a Câmera. Para tarefas de escanear (como os outdoors), use o WAiNK.</li>
        <li>Caçou um animal do Snapmatic? Fotografe a carcaça para o Bret antes de seguir.</li>
        <li>Para fotos caprichadas, use o Photo Studio. Para fotos rápidas e selfies, o celular.</li>
      </ul>

      <div className="flagra-cta">
        <MarcaFlagra tamanho={40} />
        <p>
          No jogo, Jason e Lucia não podem postar. <b>Você pode.</b> O Flagra é a nossa rede de prints do GTA 6: poste
          seus flagras de Leonida, siga a galera, curta e comente.
        </p>
        <Link prefetch={false} href="/flagra" className="btn btn-principal">Abrir o Flagra</Link>
      </div>

      <p className="dica">
        Fontes: GTA Wiki (CC BY-SA 3.0), GTABase, GameSpot e PC Gamer, nos links de cada item. Snapmatic é uma marca do
        jogo; a Rota Leonida e o Flagra não têm ligação com a Rockstar Games.
      </p>
    </Pagina>
  );
}
