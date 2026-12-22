# Roadmap

Levantamento de dezembro de 2026. Limites e preços mudam: confira de novo antes de construir.

## 1. YouTube, sem banco

Em ordem de prioridade.

1. **Carregar todos os comentários e filtrar no navegador.** Cada página traz até 100
   comentários por 1 unidade de cota, então 10 mil comentários custam cerca de 100 das
   10.000 unidades diárias. É a base dos próximos quatro itens.
2. **Ordenar e filtrar:** mais curtidos, mais recentes, com link, só do criador, por autor.
3. **Momentos do vídeo:** juntar os timestamps citados ("3:42") numa linha do tempo clicável.
4. **Exportar** em CSV ou JSON.
5. **Resumo visual:** palavras mais usadas, comentários por dia, perguntas sem resposta.
6. **Buscar no canal inteiro.** A API aceita `allThreadsRelatedToChannelId` com
   `searchTerms`. Bom para "onde foi que alguém falou de X?".
7. **Vídeos recentes** em `localStorage`, só no aparelho.
8. **Bookmarklet ou extensão:** abrir a busca a partir da página do YouTube.

## 2. Outras plataformas

| Plataforma  | Dá?     | Situação                                                            |
| ----------- | ------- | ------------------------------------------------------------------- |
| Hacker News | Sim     | API pública da Algolia, sem chave, chamada direto do navegador      |
| Lemmy       | Sim     | API pública com busca de comentários, sem chave                     |
| Bluesky     | Sim     | Thread completa é pública. A busca global respondeu 403 sem login   |
| Reddit      | Difícil | Exige aprovação prévia, e o acesso sem login respondeu 403          |
| TikTok      | Não     | API de pesquisa só para pesquisadores sem fins lucrativos aprovados |
| Instagram   | Não     | Não achei API oficial para comentários de posts de terceiros        |

Hacker News, Lemmy e Bluesky foram testados com uma chamada real. Raspar TikTok ou
Instagram quebraria com frequência e traria risco com os termos de uso.

Começar por Hacker News: valida a ideia de "cole qualquer link" com pouco código.

## 3. Com banco

Só vale quando algo precisa existir entre aparelhos ou rodar com o app fechado.

- **Alertas:** avisar quando surgir um comentário novo com certa palavra. É o melhor motivo
  para ter banco, e um cron diário resolve.
- **Coleções:** salvar comentários com notas e compartilhar por link.
- **Evolução:** guardar números por dia e mostrar o crescimento de um vídeo.
- **Busca por significado:** encontrar "qual é a música?" sem a palavra exata (exige embeddings).

As políticas do YouTube limitam por quanto tempo dados da API podem ficar guardados.
Reler essas regras antes de persistir comentários.

### Turso ou Supabase

|             | Turso free                         | Supabase free                              |
| ----------- | ---------------------------------- | ------------------------------------------ |
| Fica parado | Arquivado após **10 dias** sem uso | Pausado após **7 dias** de pouca atividade |
| Como volta  | CLI ou API (`group unarchive`)     | Pelo painel, em até 1 ano                  |
| O que é     | SQLite                             | Postgres, com login, storage e realtime    |
| Limites     | 100 bancos, 5 GB                   | Ver a página de preços                     |

**Escolha: Turso**, se a necessidade for só guardar dados. Supabase se precisar de login.

### Manter acordado com cron da Vercel

O plano Hobby aceita cron uma vez por dia. Usar **diário**, não a cada 6 dias: a Supabase
fala em "algumas requisições por dia" e não garante que isso evite a pausa. Um alerta
diário já serviria de keep-alive.

```json
{ "crons": [{ "path": "/api/cron", "schedule": "0 12 * * *" }] }
```

Proteger a rota com `CRON_SECRET` e fazer uma consulta real ao banco.

### Fontes

- [Turso: arquivamento por inatividade](https://docs.turso.tech/cli/group/unarchive)
- [Turso: preços](https://turso.tech/pricing)
- [Supabase: pausa de projetos](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Vercel: limites de cron](https://vercel.com/docs/cron-jobs/usage-and-pricing)
- [YouTube: custo de cota](https://developers.google.com/youtube/v3/determine_quota_cost)
- [YouTube: commentThreads.list](https://developers.google.com/youtube/v3/docs/commentThreads/list)
- [TikTok: Research API](https://developers.tiktok.com/docs/en/about-research-api)

## 4. Como portfólio

Os itens 1, 3 e 5 da primeira seção juntos contam a melhor história: colar um link e ver
milhares de comentários virarem algo navegável, com lista virtualizada e sem servidor pesado.
